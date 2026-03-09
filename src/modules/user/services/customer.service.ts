import {
    BadRequestException,
    Inject,
    Injectable,
    InternalServerErrorException,
    NotFoundException
} from '@nestjs/common';
import { Customer } from '../entities/customer.entity';
import { CustomersRepository } from '../repositories/customer.repository';
import { UserUtils } from '../utils/user.util';
import { ValidationErrorMessage, ValidationException } from 'src/core/validation';
import { FileStoreService } from 'src/modules/file-store/services/file-store.service';
import { CustomerPickupLocationDTO } from '../dto/customerPickupLocation.dto';
import { PickupLocationsRepository } from '../repositories/pickup-location.repository';
import { BrokeragesRepository } from '../repositories/brokerage.repository';
import { CustomerPaymentMethodsRepository } from '../repositories/customer-payment-method.repository';
import { Brokerage } from '../entities/brokerage.entity';
import { UpdateCustomerRequestDTO } from 'src/modules/auth/dto/UpdateCustomerRequest.dto';
import { PhotosRepository } from '../repositories/photo.repository';
import { Market } from 'src/modules/product/entities/markets.entity';
import { RegisterRequestDTO } from 'src/modules/auth/dto/registerRequest.dto';
import { IPagination } from 'src/core/pagination';
import { PaginatedDataDTO } from 'src/core/pagination/dtos/paginated-data.dto';
import { CustomerBillingAddressesRepository } from '../repositories/customer-billing-address.repository';
import { CustomerPaymentService } from './customer-payment.service';
import { CreateContactDTO } from 'src/modules/contact/dto/createContact.dto';
import { ContactService } from 'src/modules/contact/services/contact.service';
import { UpdateContactDTO } from 'src/modules/contact/dto/updateContact.dto';
import { CustomerAuthorizeProfileRepository } from "../repositories/customer-authorize-profile.repository";
import { CustomerAuthorizeProfile } from '../entities/customer-authorize-profile.entity';
import { Listing } from 'src/modules/listing/entities/listing.entity';
import { ZipCodeService } from 'src/modules/product/services/zipcode.service';
import { Status } from 'src/modules/listing/enums/status.enum';
import { BillingStatus } from 'src/modules/listing/enums/billing_status.enum';
import NodeGeocoder from "node-geocoder";
import { ServiceRegionsRepository } from 'src/modules/order/repositories/service-region.repository';
import { NoteService } from 'src/modules/note/services/note.service';
import { OrderUtils } from 'src/modules/order/utils/order.util';
import { EmailService } from 'src/modules/email/services/email.service';
import { GroupInstructionTypes } from "../../order/enums/group-instruction-type.enum";
import { CustomerMarketingAltRepository } from "../repositories/customer-marketing-alt.repository";
import { productCodes } from 'src/modules/order/enums/products-code.enum';
import { PickupLocation } from '../entities/pickup-location.entity';
import { DataSource } from 'typeorm';
import { AppointmentSchedule } from 'src/modules/order/entities/appointment-schedule-status.entity';
import { AppointmentScheduleStatuses } from "../../order/enums/appointment-schedule-statuses";

const googleMapOptions = {
    provider: "google",
    apiKey: "AIzaSyDoUWCuNupwwoUvdomHMxixBpv6llm-M7Y", // for Mapquest, OpenCage, Google Premier
    formatter: null, // 'gpx', 'string', ...
};
@Injectable()
export class CustomerService {

    constructor(
        private readonly userUtils: UserUtils,
        @Inject(CustomersRepository.name)
        private readonly customerRepository: CustomersRepository,
        @Inject(CustomerPaymentMethodsRepository.name)
        private readonly customerPaymentRepository: CustomerPaymentMethodsRepository,
        private readonly fileStoreService: FileStoreService,
        @Inject(PickupLocationsRepository.name)
        private readonly pickupLocationRepository: PickupLocationsRepository,
        @Inject(BrokeragesRepository.name)
        private readonly brokerageRepository: BrokeragesRepository,
        @Inject(PhotosRepository.name)
        private readonly photoRepository: PhotosRepository,
        @Inject(CustomerBillingAddressesRepository.name)
        private readonly customerBillingAddressesRepository: CustomerBillingAddressesRepository,
        private readonly customerPaymentService: CustomerPaymentService,
        private readonly contactService: ContactService,
        @Inject(CustomerAuthorizeProfileRepository)
        private readonly customerAuthorizeProfileRepository: CustomerAuthorizeProfileRepository,
        private readonly zipCodeService: ZipCodeService,
        @Inject(ServiceRegionsRepository.name)
        private readonly serviceRegionsRepository: ServiceRegionsRepository,
        private readonly noteService: NoteService,
        @Inject(OrderUtils.name)
        private readonly orderUtils: OrderUtils,
        private readonly emailService: EmailService,
        @Inject(CustomerMarketingAltRepository)
        private readonly marketingAltRepo: CustomerMarketingAltRepository,
        private dataSource: DataSource
    ) {
    }

    async findByUsername(username: string): Promise<Customer | undefined> {
        return await this.customerRepository.getOneWithOrConditions([{ username, is_deleted: 0, is_disabled: 0 }], ["markets", "brokerages"],);
    }

    async findByEmail(email: string): Promise<Customer | undefined> {
        return await this.customerRepository.getOne([{ email, is_deleted: 0, is_disabled: 0 }], ["markets", "brokerages"],);
    }

    async getUserList(userId: any, pagination: IPagination, searchQuery: string, brokerageId: number, market_id: number): Promise<PaginatedDataDTO<Customer>> {
        try {

            const result = await this.customerRepository.getCustomerList(pagination, searchQuery, brokerageId, market_id);

            pagination.totalPages = Math.floor(result.total / pagination.limit);
            pagination.totalCount = result.total;
            pagination.skip = (Number(pagination.page) - 1) * pagination.limit;

            return {
                list: result.data,
                _meta: pagination,
            };

        } catch (error) {
            throw error;
        }
    }

    public async updatePassword(customer: Customer, password: string): Promise<any> {
        const newPassword = await this.userUtils.encryptPassword(password);
        return await this.customerRepository.update(customer.id, {
            password_hash: newPassword
        });
    }

    async findUserByAny(facebookId: string, userData): Promise<Customer | undefined> {
        let user = await this.customerRepository.getOne({ facebookId });

        if (!user && userData.email) {
            user = await this.customerRepository.getOne({ email: userData.email });
        }

        if (!user && userData.phone) {
            user = await this.customerRepository.getOne({ phone: userData.phone });
        }

        return user;
    }

    async getUser(userId: number): Promise<Customer> {
        try {
            return await this.customerRepository.getOne(
                { id: userId }, null, ["markets"]);
        } catch (error) {

        }

    }

    async getUserById(userId: number, customerId: number): Promise<Customer> {
        try {
            if (!customerId) {
                customerId = userId;
            }
            let childAccounts = await this.customerRepository.getChildAccountsForCustomer(customerId);

            let customer = await this.customerRepository.getOne(
                { id: customerId }, null, [
                "markets",
                "discount",
                "brokerages",
                "discount.product_variant_discount",
                "discount.product_variant_discount.product_variant_price",
                "discount.package_product_variant_discount",
                "discount.package_product_variant_discount.package_product_variant_price",
                "discount.package_product_variant_discount.package_product_variant_price.product_variant_price",
                "discount.package_product_variant_discount.package_product_variant_price.product_variant_price.product",
                "discount.package_product_variant_discount.package_product_variant_price.packages",
                "packages",
                "packages.package_type",
                "packages.package_has_product_variant",
                "packages.package_has_product_variant.product_variant_price",
                "packages.package_has_product_variant.product_variant_price.product",
                "contactCustomerEmail",
                "contactCustomerEmail.contactEmail",
                "contactCustomerEmail.contactEmail.contact",
                "contactCustomerEmail.contactEmail.contact.contactPhone",
                "marketing_alts"
            ]);

            if (customer.marketing_alts.length > 0) {
                customer.marketing_alts = customer.marketing_alts.filter((alt) => alt.is_deleted === false);
            }

            customer.is_parent = childAccounts.length > 0;

            return customer;
        } catch (error) {

        }

    }

    public async registerUser(requestData: RegisterRequestDTO, userId: number): Promise<Customer> {

        let {
            email,
            username,
            password_hash,
            brokerage,
            first_name,
            last_name,
            phone,
            photo_filename,
            logo_filename,
            markets,
            city,
            zip_code,
            state,
            address,
            email_intent,
            email_type,
            is_invoice_customer,
        } = requestData;
        password_hash = await this.userUtils.encryptPassword(password_hash);

        try {
            const customerExist = await this.customerRepository.getOne({ username: username, company_id: 2 });
            if (customerExist) {
                throw new BadRequestException("Username already exists");
            }

            // if(!brokerage_id){
            //   const brokerageExist = await this.brokerageRepository.getOne({name: brokerage_name});
            //   
            //   if(brokerageExist){
            //     throw new BadRequestException("Brokerage already exsists");
            //   }
            //   brokerage.name=brokerage_name;
            //   brokerage.city=brokerage_state;
            //   brokerage.state=brokerage_city

            //   brokerage = await this.brokerageRepository.create(brokerage);

            //   

            // }
            const registerCustomer = new Customer();
            registerCustomer.first_name = first_name;
            registerCustomer.last_name = last_name;
            registerCustomer.name = first_name + " " + last_name;
            registerCustomer.email = email;
            registerCustomer.password_hash = password_hash;
            registerCustomer.username = username;
            registerCustomer.company_id = 2;
            registerCustomer.phone = phone;
            registerCustomer.photo_filename = photo_filename;
            registerCustomer.logo_filename = logo_filename;
            registerCustomer.city = city;
            registerCustomer.zip_code = zip_code;
            registerCustomer.state = state;
            registerCustomer.address = address;
            registerCustomer.is_invoice_customer = is_invoice_customer;

            if (brokerage && brokerage.length > 0) {
                let brokerageArr = [];
                brokerage.map((broker) => {
                    let brokerage = new Brokerage();
                    brokerage.id = broker;
                    brokerageArr.push(brokerage);
                });
                registerCustomer.brokerages = brokerageArr;
            }

            if (markets && markets.length > 0) {
                let marketArr = [];
                markets.map((marketSave) => {
                    const market = new Market();
                    market.id = marketSave;
                    marketArr.push(market);
                });

                registerCustomer.markets = marketArr;
            }
            const newUser: Customer = await this.customerRepository.create(registerCustomer);

            if (first_name && (registerCustomer.email || registerCustomer.phone)) {
                const createContactDTO = new CreateContactDTO();
                createContactDTO.first_name = first_name;
                createContactDTO.last_name = last_name;
                createContactDTO.company_name = "";
                createContactDTO.customer_id = newUser.id;
                createContactDTO.email = registerCustomer.email;
                createContactDTO.email_intent = email_intent ? email_intent : "All";
                createContactDTO.email_type = email_type;
                createContactDTO.phone_number = newUser.phone;
                createContactDTO.phone_type = "primary";

                await this.contactService.addContact(createContactDTO, true, true);
            }

            return newUser;

        } catch (error) {
            if (error.code === "ER_DUP_ENTRY") {
                throw new ValidationException([error.sqlMessage]);
            } else if (error.status === 400) {
                throw new BadRequestException(error.message);
            } else {
                console.error(error)
                throw new InternalServerErrorException(error.message);
            }
        }
    }

    async updateUser(userId: number, updateCustomer: UpdateCustomerRequestDTO, customerId: number): Promise<Customer> {
        try {
            let {
                brokerage,
                photo_filename,
                logo_filename,
                address,
                city,
                zip_code,
                state,
                username,
                email,
                phone,
                first_name,
                last_name,
                mls_login,
                mls_password,
                markets,
                is_disabled,
                password_hash,
                email_type,
                email_intent,
                is_deleted,
                is_invoice_customer,
            } = updateCustomer;

            const customerUserNameExist = await this.customerRepository.getOne({ username: username, company_id: 2 });
            //
            if (customerUserNameExist && customerUserNameExist.id != customerId) {
                throw new BadRequestException("Username already exsists");
            }

            // if(!brokerage_id&&brokerage_name){

            //   const brokerageExist = await this.brokerageRepository.getOne({name: brokerage_name});

            //     if(brokerageExist){
            //       throw new BadRequestException("Brokerage already exsists");
            //     }
            //   brokerage.name=brokerage_name;
            //   brokerage.city=brokerage_state;
            //   brokerage.state=brokerage_city
            //   brokerage.createdAt=new Date()

            //   brokerage = await this.brokerageRepository.create(brokerage);
            //   updateCustomer.brokerage_id=brokerage.id
            // }

            const customerExist: Customer = await this.customerRepository.getOne({ id: customerId });
            if (!customerExist) {
                throw new BadRequestException("Username not found");
            } else {

                if (password_hash)
                    password_hash = await this.userUtils.encryptPassword(password_hash);
                customerExist.password_hash = password_hash;

                if (photo_filename)
                    customerExist.photo_filename = photo_filename;

                if (logo_filename)
                    customerExist.logo_filename = logo_filename;

                if (city)
                    customerExist.city = city;

                if (zip_code)
                    customerExist.zip_code = zip_code;

                if (state)
                    customerExist.state = state;

                if (username)
                    customerExist.username = username;

                if (email)
                    customerExist.email = email;

                if (phone)
                    customerExist.phone = phone;

                if (first_name)
                    customerExist.first_name = first_name;

                if (last_name)
                    customerExist.last_name = last_name;

                if (first_name && last_name) {
                    customerExist.name = first_name + " " + last_name;
                }
                if (address)
                    customerExist.address = address;

                if (mls_login || mls_login == "")
                    customerExist.mls_login = mls_login;

                if (mls_password || mls_password == "")
                    customerExist.mls_password = mls_password;

                if (is_disabled || is_disabled == 0)
                    customerExist.is_disabled = is_disabled;

                if (is_deleted || is_deleted == 0)
                    customerExist.is_deleted = is_deleted;

                customerExist.is_invoice_customer = is_invoice_customer;

                if (markets && markets.length > 0) {
                    let brokerArr = [];
                    brokerage.map((broker) => {
                        let brokerage = new Brokerage();
                        brokerage.id = broker;
                        brokerArr.push(brokerage);
                    });

                    customerExist.brokerages = brokerArr;

                }

            }

            if (markets && markets.length > 0) {
                let marketArr = [];
                markets.map((marketSave) => {
                    const market = new Market();
                    market.id = marketSave;
                    marketArr.push(market);
                });

                customerExist.markets = marketArr;

            }

            const newUser = await this.customerRepository.create(customerExist);

            if (updateCustomer.contact_id) {
                const updateContactDTO = new UpdateContactDTO();

                if (first_name)
                    updateContactDTO.first_name = first_name;

                if (last_name)
                    updateContactDTO.last_name = last_name;

                if (email)
                    updateContactDTO.email_contact_id = updateContactDTO.email_contact_id;
                updateContactDTO.email = email;

                if (updateCustomer.email_contact_id && email_type)
                    updateContactDTO.email_contact_id = updateCustomer.email_contact_id;
                updateContactDTO.email_type = updateCustomer.email_type;

                if (updateCustomer.customer_email_id && email_intent)
                    updateContactDTO.customer_email_id = updateCustomer.customer_email_id;
                updateContactDTO.email_intent = email_intent;

                if (updateCustomer.phone_contact_id && phone)
                    updateContactDTO.phone_contact_id = updateCustomer.phone_contact_id;
                updateContactDTO.phone_number = phone;

                await this.contactService.updateContact(updateCustomer.contact_id, updateContactDTO);
            }
            return newUser;
            // return await this.customerRepository.updateAndGetEntity(
            //     userId,
            //     requestData
            // );
        } catch (error) {
            if (error.code === "ER_DUP_ENTRY") {
                throw new ValidationException([ValidationErrorMessage.DuplicateUser]);
            } else {
                console.error(error)
                throw new InternalServerErrorException(error.message);
            }
        }
    }

    async uploadCustomerImage(image: Express.Multer.File): Promise<any> {
        try {

            const newFileName: string = await this.fileStoreService.uploadImage(image);

            const response = { image_url: newFileName };
            return response;

        } catch (error) {
            throw error;
        }
    }

    async uploadCustomerProfileImage(image: Express.Multer.File, imageType: string, customerIdStr?: number): Promise<any> {
        try {
            const newFileUrls: any = await this.fileStoreService.uploadImage(image);
            const customerId = Number(customerIdStr);
            const customer = await this.customerRepository.getOne({ id: customerId });
            if (customer) {
                switch (imageType) {
                    case "headshot":
                        const originalPhoto = customer.photo_filename;
                        await this.customerRepository.update(customerId, { photo_filename: newFileUrls.file_url_slug });
                        await this.noteService.createCustomerLog(`Profile photo updated: ${originalPhoto} -> ${newFileUrls.file_url_slug}`, customerId, null);
                        break;
                    case "logo":
                        const originalLogo = customer.logo_filename;
                        await this.customerRepository.update(customerId, { logo_filename: newFileUrls.file_url_slug });
                        await this.noteService.createCustomerLog(`Profile logo updated: ${originalLogo} -> ${newFileUrls.file_url_slug}`, customerId, null);
                        break;
                }
            }
            return newFileUrls;
        } catch (error) {
            throw error;
        }
    }

    async insertCustomerInventoryPickup(image: Express.Multer.File): Promise<any> {
        try {

            const newFileName: any = await this.fileStoreService.uploadImage(image);

            const response = { image_url: newFileName.file_url };
            return response;

        } catch (error) {
            console.error(error)
            throw new InternalServerErrorException(error.message);
        }
    }

    async processInventoryPickupRequest(userId: any, userPickupLocationData: CustomerPickupLocationDTO): Promise<any> {
        const queryRunner = this.dataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();

        try {
            await this.orderUtils.validateDate(userPickupLocationData.date);
            const { instructions, unit, city, state, property_address, zip_code, sign_qty, lockbox_qty, rider_qty, access_time,date } = userPickupLocationData;
            const zipcodeMarket = await this.zipCodeService.getZipCodePrice(
                zip_code,
                userId
            );
            const customer = await this.customerRepository.getOneById(userId, null, ['brokerages', 'markets', 'marketingLeads', 'marketingLeads.admin']);
            const listingModified = new Listing();
            const geocoder = NodeGeocoder(googleMapOptions);

            listingModified.address = property_address;
            listingModified.zip_code = zip_code;
            listingModified.state = state;
            listingModified.city = city;
            listingModified.unit_number = unit || '';
            listingModified.access_special = instructions || '';

            if (property_address) {
                const resGeo = await geocoder.geocode({
                    address: property_address,
                    zipcode: zip_code
                });
                if (resGeo.length > 0) {
                    listingModified.lat = resGeo[0].latitude;
                    listingModified.lng = resGeo[0].longitude;

                    const serviceRegion =
                        await this.serviceRegionsRepository.getServiceRegionv2(
                            resGeo[0].latitude,
                            resGeo[0].longitude
                        );

                    if (serviceRegion) {
                        //@ts-ignore
                        listingModified.service_region_id = serviceRegion.id;
                    }
                } else {
                    listingModified.lat = "0";
                    listingModified.lng = "0";
                }
            }
            listingModified.customer_id = customer.id;
            listingModified.status = Status.ACTIVE;
            listingModified.billing_status = BillingStatus.NONE;
            listingModified.billing_status_ts = Math.floor(
                Date.now() / 1000
            ).toString();
            listingModified.order_class = "";
            listingModified.at_fault = "";
            listingModified.is_hires = false;
            listingModified.coupon_code = "";
            listingModified.rider_text = "";
            listingModified.listing_ref = "";
            listingModified.manual_gps = 0;
            listingModified.flag = false;
            listingModified.marketing_alt = "1";
            listingModified.market_id = zipcodeMarket.markets.id;
            listingModified.created_ts = Math.floor(Date.now() / 1000);
            listingModified.first_order = 0;
            listingModified.access_time = access_time;
            listingModified.square_footage = 0;
            listingModified.occupancy = '';
            listingModified.contact_name = '';
            listingModified.contact_phone = '';
            listingModified.mls_number = '';
            listingModified.original_order = 0;
            listingModified.parent_order = 0;
            listingModified.sale_type = '';
            listingModified.access_date = date;
            
            let listingCreated = await queryRunner.manager.save(Listing, listingModified);
            await this.noteService.createTransactionalListingLog(queryRunner, "Inventory Pickup. Triggered on React.", listingCreated.id);

            if (listingCreated) {
                await queryRunner.manager.update(Listing, listingCreated.id, {
                    parent_order: listingCreated.id,
                    original_order: listingCreated.id
                });
                if (userPickupLocationData.other) {
                    await this.orderUtils.insertTransactionalInstruction(queryRunner,
                        listingCreated.id,
                        userPickupLocationData.other,
                        GroupInstructionTypes.INVENTORY,
                    );
                }
            }

            if (!sign_qty && !lockbox_qty && !rider_qty) return;
            const { appointmentCreated, scheduleData } = await this.orderUtils.createAppointmentForListing(
              listingCreated, listingCreated.access_date, true, AppointmentScheduleStatuses.NEEDS_SCHEDULED, queryRunner);

            const productList = await this.orderUtils.getProductList([productCodes.LockboxInventoryPickup, productCodes.SignInventoryPickup, productCodes.RiderInventoryPickup]);
            const pickupData = [
                { qty: sign_qty, type: productCodes.SignInventoryPickup },
                { qty: lockbox_qty, type: productCodes.LockboxInventoryPickup },
                { qty: rider_qty, type: productCodes.RiderInventoryPickup },
            ];

            for (const { qty, type } of pickupData) {
                if (!qty) continue;
                const matchedProduct = productList[0].find(p => p.code === type);
                if (!matchedProduct) {
                    console.error('No matching product for pickup. Type: ' + type);
                    continue;
                }
                await this.orderUtils.createAppointmentServiceForListing(appointmentCreated.id, matchedProduct.id, null, 0, 'Quantity: ' + qty, queryRunner);
            }

            const inventoryItem = [];
            if (sign_qty > 0) {
                inventoryItem.push({ type: 'sign', qty: sign_qty });
            }

            if (lockbox_qty > 0) {
                inventoryItem.push({ type: 'lockbox', qty: lockbox_qty });
            }

            if (rider_qty > 0) {
                inventoryItem.push({ type: 'rider', qty: rider_qty });
            }
            const response = queryRunner.manager.save(PickupLocation, userPickupLocationData);

            await this.emailService.inventoryPickup(customer.email, userPickupLocationData, inventoryItem, listingCreated.access_date, userPickupLocationData.other);
            await queryRunner.commitTransaction();
            return response;
        } catch (error) {
            await queryRunner.rollbackTransaction();
            console.error(error)
            throw new InternalServerErrorException(error.message);
        } finally {
            await queryRunner.release();
        }
    }

    async userPayment(userPickupLocationData: CustomerPickupLocationDTO): Promise<any> {
        try {
            const response = await this.pickupLocationRepository.create(userPickupLocationData);
            return response;

        } catch (error) {
            console.error(error)
            throw new InternalServerErrorException(error.message);
        }
    }

    async getLinkAccount(userId: number) {
        try {

            const response = await this.customerRepository.getAll({ trans_coord: userId });
            return response[0];
        } catch (error) {
            console.error(error)
            throw new InternalServerErrorException(error.message);
        }
    }

    async getPaymentProfile(userId: number, childAccountId: number = null) {
        try {
            let childPaymentMethods = [];
            if (childAccountId) {
                childPaymentMethods = await this.customerPaymentRepository.getRLPaymentMethods(childAccountId);
            }

            let cardList = await this.customerPaymentRepository.getRLPaymentMethods(userId);

            if (childPaymentMethods.length > 0) cardList.push(...childPaymentMethods);

            const promises = cardList.map(async (card) => {
                const cardBilling = await this.getCustomerBillingInformation(card.customer_id, card.id);
                card.first_name = cardBilling ? cardBilling?.firstName : "";
                card.last_name = cardBilling ? cardBilling?.lastName : "";
                return card;
            });

            const updatedCardList = await Promise.all(promises);
            return updatedCardList;
        } catch (error) {
            console.error(error)
            throw new InternalServerErrorException(error.message);
        }
    }

    async getLinkAccountUserList(userId: number) {
        try {
            let customerExsit;
            let i = 1;
            let customerList = [];
            let linkAccountId;
            customerExsit = await this.customerRepository.getOne({ id: userId });

            if (customerExsit.trans_coord) {

                for (let i = 0; i < 15; i++) {
                    customerExsit = await this.customerRepository.getOne({ id: customerExsit.trans_coord });
                    customerList.push(customerExsit);

                    const linkCustomerExistArray = customerList.filter(cus => cus.id === customerExsit.trans_coord);
                    if (!customerExsit.trans_coord || linkCustomerExistArray.length > 0) {
                        break;
                    }
                }

            }

            return customerList;
        } catch (error) {
            console.error(error)
            throw new InternalServerErrorException(error.message);
        }
    }

    async addLinkAccountProfile(parentId: number, customerId: number, creditObj: any) {
        try {
            if (customerId && parentId) {
                if (customerId != parentId) {
                    const parentCustomer = await this.customerRepository.getOne({ id: parentId });
                    const subCustomer = await this.customerRepository.getOne({ id: customerId });

                    if (!parentCustomer) {
                        throw new BadRequestException("Parent Customer not found");
                    }
                    if (!subCustomer) {
                        throw new BadRequestException("Sub Customer not found");
                    }

                    if (parentCustomer.trans_coord && parentCustomer.trans_coord !== 0) {
                        throw new BadRequestException("This user already linked");
                    }

                    // if(creditObj&&(!creditObj.credit_card&&creditObj.credit_card!=0)){
                    //   throw new BadRequestException("Credit Card option empty");
                    // }

                    const updatedCustomer = await this.customerRepository.update(parentId, {
                        trans_coord: customerId,
                        creditcard_access: creditObj.credit_card
                    });
                    return updatedCustomer;
                } else {
                    throw new BadRequestException("Cannot link your own account");
                }

            }

        } catch (error) {
            console.error(error)
            throw new InternalServerErrorException(error.message);
        }
    }

    async removeLinkAccountProfile(parentId: number, customerId: number) {
        try {
            if (customerId && parentId) {
                const parentCustomer = await this.customerRepository.getOne({ id: parentId });
                const subCustomer = await this.customerRepository.getOne({ id: customerId, trans_coord: parentId });

                if (!parentCustomer) {
                    throw new BadRequestException("Parent Customer not found");
                }
                if (!subCustomer) {
                    throw new BadRequestException("Sub Customer linked with parent customer not found");
                }

                const updatedCustomer = await this.customerRepository.update(customerId, { trans_coord: 0 });
                return updatedCustomer;
            }

        } catch (error) {
            console.error(error)
            throw new InternalServerErrorException(error.message);
        }
    }

    async removeCustomer(customerId: number): Promise<any> {
        try {
            const customer = await this.customerRepository.getOneById(customerId);

            if (customer) {
                const customerDeleted = await this.customerRepository.update(customerId, { is_deleted: 1 });
            } else {
                throw new BadRequestException("Customer not found");
            }

        } catch (error) {
            throw error;
        }
    }

    async saveCustomerWithBillingInformation(userId: number, saveCardData: any): Promise<any> {
        try {
            const addressBilling = saveCardData.billing_address;
            const cardDetails = saveCardData.card_details;

            const customer = await this.customerRepository.getOneById(userId);
            let response = null;
            if (cardDetails) {
                const authProfile = await this.customerAuthorizeProfileRepository.getRLAuthProfile(userId);
                customer.anet_customer_profile_id = authProfile?.auth_profile_id;

                if (!customer.anet_customer_profile_id) {
                    response = await this.customerPaymentService.createCustomerProfile(customer, cardDetails, addressBilling);
                } else {
                    response = await this.customerPaymentService.createCustomerPaymentProfile(customer, cardDetails, addressBilling);
                }

            }
            if (response?.error) {
                throw new BadRequestException(response.message);
            } else {
                return response;
            }

        } catch (error) {

            throw error;
        }
    }

    async getCustomerBillingInformation(userId: number, cardId: any): Promise<any> {
        try {

            const customer = await this.customerRepository.getOneById(userId);

            let customerAuthProfile: CustomerAuthorizeProfile;
            customerAuthProfile = await this.customerAuthorizeProfileRepository.getRLAuthProfile(customer.id);

            if (customerAuthProfile) {
                customer.anet_customer_profile_id = customerAuthProfile.auth_profile_id;
            }

            if (customer.anet_customer_profile_id) {
                const customerCardDetails = await this.customerPaymentRepository.getOneById(cardId);
                if (customerCardDetails && customerCardDetails.customer_id === userId) {

                    const paymentProfile: any = await this.customerPaymentService.getCustomerPaymentProfileDetails(customer.anet_customer_profile_id, customerCardDetails.anet_payment_profile_id);

                    if (paymentProfile) {
                        const data = {
                            ...paymentProfile?.paymentProfile?.billTo,
                            isPrimary: customerCardDetails.is_primary
                        };

                        return data;
                    } else {
                        throw new NotFoundException("Credit Card Not Found");
                    }
                }
            }

        } catch (error) {
            throw error;
        }
    }

    async updateCustomerCardDetails(userId: number, cardId: number, cardDetails: any): Promise<any> {
        try {

            const customerCardDetails = await this.customerPaymentRepository.getOneById(cardId);
            const customer = await this.customerRepository.getOneById(userId);

            if (customerCardDetails && customerCardDetails.customer_id == userId) {
                // const cardProfileDetails:any = await this.customerPaymentService.getCustomerPaymentDetailsByProfile(cardId);
                const cardDetailsUpdated = cardDetails?.card_details;
                const billingDetails = cardDetails?.billing_address;

                if (cardDetailsUpdated || billingDetails) {

                    const updateCardProfileDetails = await this.customerPaymentService.updateCustomerPaymentProfile(customer,
                        customerCardDetails, cardDetails);

                    const paymentProfileList = await this.customerPaymentRepository.getAll({ customer_id: userId });

                    if (paymentProfileList[0] && paymentProfileList[0].length > 0 && cardDetailsUpdated?.is_primary) {
                        Promise.all(
                            paymentProfileList[0].map(async (cardItem) => {
                                if (cardDetailsUpdated?.is_primary) {
                                    if (cardItem.id == cardId) {
                                        await this.customerPaymentRepository.update(cardId, { is_primary: cardDetailsUpdated?.is_primary });
                                    } else {
                                        await this.customerPaymentRepository.update(cardItem.id, { is_primary: 0 });
                                    }
                                }
                            })
                        );
                    }
                    if (cardDetailsUpdated?.is_primary == 0) {
                        await this.customerPaymentRepository.update(cardId, { is_primary: cardDetailsUpdated?.is_primary });
                    }

                    return updateCardProfileDetails;
                }

            } else {
                throw new BadRequestException("Card not found");
            }

        } catch (error) {
            throw error;
        }
    }

    async deleteCustomerCardDetails(userId: number, cardId: number): Promise<any> {
        const customerCardDetails = await this.customerPaymentRepository.getOneById(cardId);
        const firstCpm = await this.customerPaymentRepository.getOneExcept(customerCardDetails.id, userId);

        if (!firstCpm) {
            throw new BadRequestException("At least one payment method should be available");
        }

        if (customerCardDetails.is_primary == 1) {
            await this.customerPaymentRepository.update(firstCpm.id, { is_primary: 1 });
        }

        const customer = await this.customerRepository.getOneById(userId);

        if (customerCardDetails && customerCardDetails.customer_id == userId) {
            const customerRLAuthProfile = await this.customerAuthorizeProfileRepository.getRLAuthProfile(customer.id);
            if (customerRLAuthProfile) {
                customer.anet_customer_profile_id = customerRLAuthProfile.auth_profile_id;
            }

            await this.customerPaymentService.deleteCustomerProfile(customer.anet_customer_profile_id, customerCardDetails.anet_payment_profile_id);
            return await this.customerPaymentRepository.remove(cardId);
        } else {
            throw new BadRequestException("Card not found");
        }
    }

    async addMarketingAlt(userId, body) {
        return await this.marketingAltRepo.create({
            customer_id: userId,
            name: body.name,
            email: body.email,
            phone: body.phone,
            photo_filename: body.photo_filename || null,
            is_deleted: false,
            website_url: body.website_url || null,
            license_number: body.license_number || null
        })
    }

    async updateMarketingAlt(altId, body) {
        return await this.marketingAltRepo.updateAndGetEntity(altId, body);
    }
}
