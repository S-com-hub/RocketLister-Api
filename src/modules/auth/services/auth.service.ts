import {
    BadRequestException,
    ForbiddenException,
    HttpException,
    Inject,
    Injectable,
    InternalServerErrorException,
    NotFoundException,
} from "@nestjs/common";
import { CacheStoreService } from "src/modules/cache-store/services/cache-store.service";
import { EmailService } from "src/modules/email/services/email.service";
import { Customer } from "src/modules/user/entities/customer.entity";
import { CustomerService } from "src/modules/user/services/customer.service";
import { NoteService } from "src/modules/note/services/note.service";
import { commonConstants, loginDevice } from "../constants/constants";
import { LoginUserDTO } from "../dto/loginUser.dto";
import { MessageResponseDTO } from "../dto/messageResponse.dto";
import { PasswordResetCacheDTO } from "../dto/passwordResetCache.dto";
import { RefreshTokenResponseDTO } from "../dto/refreshTokenResponse.dto";
import { ResetPasswordRequestDTO } from "../dto/resetPasswordRequest.dto";
import { ResetPasswordVerifyRequestDTO } from "../dto/resetPasswordVerifyRequest.dto";
import { TokenResponseDTO } from "../dto/tokenResponse.dto";
import { AuthUtils } from "../utils/auth.util";
import { TokenService } from "./token.service";
import { RegisterRequestDTO } from "../dto/registerRequest.dto";
import { LoginRefreshDTO } from "../dto/loginRefresh.dto";
import { CustomersRepository } from "src/modules/user/repositories/customer.repository";
import { MarketingLeadRepository } from "src/modules/user/repositories/marketing-lead.repository";
import { UserUtils } from "src/modules/user/utils/user.util";
import { ValidationErrorMessage, ValidationException, } from "src/core/validation";
import { UpdatePasswordRequestDTO } from "../dto/updatePasswordRequest.dto";
import Password from "node-php-password";
import { BrokeragesRepository } from 'src/modules/user/repositories/brokerage.repository';
import { Brokerage } from 'src/modules/user/entities/brokerage.entity';
import { AffiliateService } from "src/modules/affiliate/services/affiliate.service";
import { UpdateCustomerRequestDTO } from '../dto/UpdateCustomerRequest.dto';
import { PhotosRepository } from 'src/modules/user/repositories/photo.repository';
import { Photo } from 'src/modules/user/entities/photo.entity';
import { Market } from "src/modules/product/entities/markets.entity";
import { AdminsRepository } from "src/modules/user/repositories/admin.repository";
import { Admin } from "src/modules/user/entities/admin.entity";
// import {PasswordHash} from "wordpress-password-js";

import configuration from '../../../core/config/configuration';
import { CreateContactDTO } from "src/modules/contact/dto/createContact.dto";
import { ContactService } from "src/modules/contact/services/contact.service";
import { UpdateContactDTO } from "src/modules/contact/dto/updateContact.dto";
const PasswordHash = require('wordpress-password-js');
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';
import { MarketingLeads } from "src/modules/user/entities/marketing-lead.entity";
import { SlackNotificationServices } from "src/modules/slack-notification/services/slack-notification.service";
import { IsNull, Like, Not } from "typeorm";
import { ListingsRepository } from "src/modules/listing/repositories/listing.repository";
import { BillingStatus } from "src/modules/listing/enums/billing_status.enum";
import { Status } from "src/modules/listing/enums/status.enum";
import { InventoryItemsRepository } from "src/modules/inventory-item/repositories/inventory-item.repository";
import { CustomerMetadataRepository } from "../../user/repositories/customer_metadata.repository";
import { Affiliate } from "src/modules/affiliate/entities/affiliate.entity";
import { LoginType } from "src/enums/login-type.enum";

@Injectable()
export class AuthService {

    constructor(
        private readonly customerService: CustomerService,
        private readonly noteService: NoteService,
        private readonly tokenService: TokenService,
        private readonly emailService: EmailService,
        private readonly affiliateService: AffiliateService,
        private readonly authUtils: AuthUtils,
        private readonly cacheService: CacheStoreService,
        @Inject(CustomersRepository.name)
        private readonly customerRepository: CustomersRepository,
        @Inject(MarketingLeadRepository.name)
        private readonly marketingLeadRepository: MarketingLeadRepository,
        private readonly userUtils: UserUtils,
        @Inject(BrokeragesRepository.name)
        private readonly brokeragesRepository: BrokeragesRepository,
        @Inject(PhotosRepository.name)
        private readonly photoRepository: PhotosRepository,
        @Inject(AdminsRepository.name)
        private readonly adminRepository: AdminsRepository,
        private readonly contactService: ContactService,
        @Inject(CACHE_MANAGER)
        private readonly cacheManager: Cache,
        @Inject(SlackNotificationServices)
        private readonly slackNotificationServices: SlackNotificationServices,
        @Inject(ListingsRepository.name)
        private readonly listingRepository: ListingsRepository,
        @Inject(InventoryItemsRepository.name)
        private readonly inventoryItemRepo: InventoryItemsRepository,
        @Inject(CustomerMetadataRepository)
        private readonly customerMetadataRepository: CustomerMetadataRepository,
    ) {
    }

    async upgradeHash(customer: Customer, pass: string): Promise<boolean> {
        let result: boolean = false;
        await this.customerService.updatePassword(customer, pass);
        await this.noteService.createCustomerLog("Password hash upgraded.", customer.id, null);
        return result;
    }

    async validateUser(username: string, pass: string): Promise<LoginUserDTO> {
        try {
            let user: LoginUserDTO = new LoginUserDTO();
            let customer: Customer = await this.customerService.findByUsername(username);
            if (!customer) customer = await this.customerService.findByEmail(username);
            if (customer) {
                if (customer.is_disabled) {
                    throw new NotFoundException('Account is disabled. If you believe this is by mistake, please give us a call.')
                }
                const hash = customer.password_hash;
                const isWordpressHash = hash && hash.startsWith("$P");
                let isValidPassword = false;
                if (isWordpressHash) {
                    const hasher = new PasswordHash()
                    isValidPassword = hasher.check(pass, hash);
                } else {
                    isValidPassword = await Password.verify(
                        pass,
                        customer.password_hash
                    ); //compare(pass, customer.password_hash);
                }
                if (isValidPassword) {
                    if (isWordpressHash) {
                        await this.upgradeHash(customer, pass);
                    }
                    await this.customerMetadataRepository.setMetadata(customer, 'last_login', new Date().toLocaleString());
                    const affiliate = await this.affiliateService.getAffiliateByCustomerId(customer.id);
                    user.id = customer.id;
                    user.customer = { ...customer };
                    user.login_type = LoginType.customer;
                    user.affiliate = affiliate ? affiliate.toDTO() : null;
                    return user;
                } else {
                    throw new NotFoundException("Password does not match");
                }
            } else {
                const affiliate = await this.affiliateService.getAffiliateByEmail(username);
                if (affiliate) {
                    if(affiliate.is_login_enabled === false){
                        throw new ForbiddenException("Sorry, Login not enabled for this account");
                    }
                    const isValidPassword: boolean = await Password.verify(
                        pass,
                        affiliate.password_hash
                    ); //compare(pass, customer.password_hash);
                    if (isValidPassword) {
                        user.id = affiliate.id;
                        user.affiliate = affiliate.toDTO();
                        user.login_type = LoginType.affiliate;
                        return user;
                    } else {
                        throw new NotFoundException("Password does not match");
                    }
                }
                const admin = await this.adminRepository.getOneWithOrConditions(
                    [
                        { username, is_deleted: 0 },
                        { email: username, is_deleted: 0 },
                    ],
                    ["admin_roles"],
                );

                if (admin) {
                    if (!admin.is_disabled) {
                        const isValidPassword: boolean = await Password.verify(
                            pass,
                            admin.password_hash
                        ); //compare(pass, customer.password_hash);

                        if (isValidPassword) {
                            user.id = admin.id;
                            user.admin = { ...admin };
                            user.login_type = LoginType.admin;
                            return user;
                        } else {
                            throw new NotFoundException("Password does not match");
                        }

                    } else {
                        throw new ForbiddenException("Sorry, Your account have been disabled")
                    }
                } else {
                    throw new NotFoundException("Sorry, User not found");
                }
            }
        } catch (error) {
            throw error
        }
    }

    public async login(loginUser: LoginUserDTO): Promise<TokenResponseDTO> {
        if (!loginDevice[loginUser.login_device]) {
            throw new NotFoundException("Login Device Type Not Found.");
        }
        return await this.tokenService.generateTokens(loginUser);
    }

    public async refreshLogin(userId: number): Promise<LoginRefreshDTO> {
        const affiliate = await this.affiliateService.getAffiliateByCustomerId(userId);
        return {
            affiliate: affiliate,
        };
    }

    public async provideNewAccessToken(
        refreshToken: string, loginDeviceId: string
    ): Promise<RefreshTokenResponseDTO> {

        if (!loginDevice[loginDeviceId]) {
            throw new NotFoundException("Login Device Type Not Found.");
        }
        const refreshTokenResponse: RefreshTokenResponseDTO = {
            accessToken: await this.tokenService.createAccessTokenFromRefreshToken(
                refreshToken, loginDevice[loginDeviceId]
            ),
        };
        return refreshTokenResponse;
    }


    public async resetPasswordRequest(email: string): Promise<MessageResponseDTO> {
        let userType : LoginType = LoginType.customer;
        let user: Customer = await this.customerRepository.getOne({ username: email, is_deleted: 0, is_disabled: 0 });
        let affiliate: Affiliate = null;
        if (!user) user = await this.customerRepository.getOne({ email, is_deleted: 0, is_disabled: 0 });
        if (!user) {
            affiliate = await this.affiliateService.getAffiliateByEmail(email);
            if (!affiliate) {
                throw new NotFoundException("Sorry, User (either Customer or Affiliate) not found with provided email/username");
            }
            userType = LoginType.affiliate;
        }
        let isAffiliate : boolean = userType === LoginType.affiliate;
        let userId = isAffiliate ? affiliate.id : user.id;
        let userEmail = isAffiliate ? affiliate.email : user.email;
        const verificationCode: string = this.authUtils.generateRandomNumber(32);

        const resetCache: PasswordResetCacheDTO = {
            code: verificationCode,
            isVerified: false,
        };

        let cachePrefix = isAffiliate ? commonConstants.affiliate_password_reset_cache_prefix : commonConstants.password_reset_cache_prefix;
        await this.cacheManager.set(
            `${cachePrefix}:${userId}`,
            resetCache,
            1800000
        );

        const link = `${configuration().password_reset.email_url}/reset-password/password-verify?token=${verificationCode}&id=${userId}&user_type=${userType}`;

        const isSent: boolean = await this.emailService.sendPasswordResetLink(userEmail, link);

        if (!isSent) {
            throw new InternalServerErrorException("Email send failed");
        }

        return { message: "A verification URL sent to your email. Please check your inbox", to_email: userEmail };
    }

    public async resetPasswordVerify(requestData: ResetPasswordVerifyRequestDTO): Promise<MessageResponseDTO> {
        let customer: Customer = null;
        let affiliate: Affiliate = null;
        const userId : number = Number(requestData.userId);
        if(requestData.userType && requestData.userType === 'affiliate'){
            affiliate = await this.affiliateService.getAffiliateById(userId);
        } else {
            customer = await this.customerRepository.getOne({ id: requestData.userId });
        }
        const userEmail = affiliate ? affiliate.email : customer?.email;


        if (!customer && !affiliate) {
            throw new NotFoundException("Sorry, User (either customer or affiliate)not found with provided email");
        }

        const cachePrefix = affiliate ? commonConstants.affiliate_password_reset_cache_prefix : commonConstants.password_reset_cache_prefix;
        const resetCache = <PasswordResetCacheDTO>await this.cacheService.get(
            `${cachePrefix}:${String(userId)}`);


        if (!resetCache || !resetCache.code) {
            throw new NotFoundException(
                "Sorry, We didn't find a password reset request or it is expired"
            );
        } else if (resetCache.isVerified === true) {
            throw new BadRequestException("Sorry, This link is expired or invalid");
        }

        if (requestData.verificationCode !== resetCache.code) {
            throw new BadRequestException("Sorry, This link is expired or invalid");
        }

        resetCache.isVerified = true;

        await this.cacheManager.set(
            `${cachePrefix}:${String(userId)}`,
            resetCache,
            1800000
        );

        const response: MessageResponseDTO = {
            message: "You have successfully verified the verification code",
            resetPasswordEmail: userEmail,
            userType: requestData.userType
        };
        return response;
    }

    public async resetPassword(requestData: ResetPasswordRequestDTO): Promise<MessageResponseDTO> {
        const { email, newPassword, userId, userType } = requestData;
        let customer: Customer = null;
        let affiliate: Affiliate = null;
        const isAffiliate : boolean = userType === 'affiliate';
        if(isAffiliate){
            affiliate = await this.affiliateService.getAffiliateById(userId);
        } else {
            customer = await this.customerRepository.getOne({ id: userId });
        }
        const id = isAffiliate ? affiliate?.id : customer?.id;
        if (id != userId) {
            throw new NotFoundException("Sorry, Provide URL user mismatch");
        }

        const cachePrefix = isAffiliate ? commonConstants.affiliate_password_reset_cache_prefix : commonConstants.password_reset_cache_prefix;
        const resetCache = <PasswordResetCacheDTO>await this.cacheService.get(
            `${cachePrefix}:${userId}`);

        if (!resetCache || !resetCache.code) {
            throw new NotFoundException(
                "Sorry, We didn't found a password reset or it is expired"
            );
        } else if (resetCache.isVerified === false) {
            throw new BadRequestException("Verification code not verified");
        }


        if (isAffiliate) {
            await this.affiliateService.resetPassword(affiliate.id, newPassword);
        } else {
            const { affected } = await this.customerService.updatePassword(
                customer,
                newPassword
            );
            if (affected === 0) {
                throw new InternalServerErrorException("Pasword update failed");
            }

        }

        await this.cacheService.delete(
            `${cachePrefix}:${id}`
        );

        const response: MessageResponseDTO = {
            message: "You have successfully updated your password. Please login",
        };
        return response;
    }

    public async registerUser(requestData: RegisterRequestDTO): Promise<Customer> {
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
            email_intent,
            email_type,
            referral_from,
            referral_source_name,
            referral_source_id
        } = requestData;
        password_hash = await this.userUtils.encryptPassword(password_hash);

        try {
            const usernameCheck = await this.customerRepository.getOne({ username: username });
            if (usernameCheck) {
                throw new BadRequestException("Username already exists. Perhaps consider resetting the password");
            }

            const emailCheck = await this.customerRepository.getOne({ email, is_deleted: 0, is_disabled: 0 });
            if (emailCheck) {
                throw new BadRequestException('Email already in system')
            }

            // let brokerage = new Brokerage();
            // if(!brokerage_id){
            //   const brokerageExist = await this.brokeragesRepository.getOne({name: brokerage_name});
            //   if(brokerageExist){
            //     throw new BadRequestException("Brokerage already exsists");
            //   }
            //   brokerage.name=brokerage_name;
            //   brokerage.city=brokerage_state;
            //   brokerage.state=brokerage_city

            //   brokerage = await this.brokeragesRepository.create(brokerage);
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
            registerCustomer.source_name = referral_source_name;
            registerCustomer.referral_from = referral_from;
            registerCustomer.created_ts = Math.floor(Date.now() / 1000);

            if (brokerage && brokerage.length > 0) {
                let brokerageArr = [];
                brokerage.map((broker) => {
                    let brokerage = new Brokerage();
                    brokerage.id = broker;
                    brokerageArr.push(brokerage)
                })
                registerCustomer.brokerages = brokerageArr
            }


            if (markets && markets.length > 0) {
                let marketArr = [];
                markets.map((marketSave) => {
                    const market = new Market();
                    market.id = marketSave;
                    marketArr.push(market)
                })
                registerCustomer.markets = marketArr
            }


            const newUser: Customer = await this.customerRepository.create(registerCustomer);
            const customer = await this.customerRepository.getOne({ id: newUser?.id }, null, ['brokerages', 'markets']);
            const admin: Admin = await this.adminRepository.getOne(
                {
                    name: referral_from,
                    assigned_departments: Like('%"7"%')
                },
            );
            const sales_rep = admin?.id ?? null;

            let marketingLead = await this.marketingLeadRepository.getOne({ email: registerCustomer.email });
            if (marketingLead) {
                const oldLead = { ...marketingLead };
                marketingLead = this.userUtils.populateMarketingLead(marketingLead, {
                    first_name,
                    last_name,
                    customer_id: newUser.id,
                    email: registerCustomer.email,
                    mobile: registerCustomer.phone,
                    referral_source: referral_from,
                    referral_source_name,
                    status: 'registered',
                    sales_rep_id: sales_rep,
                    market_id: markets[0],
                    isNew: false,
                });
                const fieldsToTrack = [
                    "first_name",
                    "last_name",
                    "customer_id",
                    "mobile",
                    "referral_source",
                    "referral_source_name",
                    "status",
                    "sales_rep_id",
                    "market_id"
                ];
                const changedFields: string[] = [];

                for (const field of fieldsToTrack) {
                    const oldValue = oldLead[field];
                    const newValue = marketingLead[field];
                    if (oldValue == null || newValue == null) continue;
                    if (oldValue !== newValue) {
                        changedFields.push(`${field} changed from '${oldValue}' to '${newValue}'`);
                    }
                }
                if (changedFields.length > 0) {
                    const logMessage = `Marketing lead updated: ${changedFields.join(", ")}`;
                    await this.noteService.createMarketingNote(logMessage, marketingLead.id);
                }
            } else {
                marketingLead = this.userUtils.populateMarketingLead(new MarketingLeads(), {
                    first_name,
                    last_name,
                    customer_id: newUser.id,
                    email: registerCustomer.email,
                    mobile: registerCustomer.phone,
                    referral_source: referral_from,
                    referral_source_name,
                    status: 'registered',
                    sales_rep_id: sales_rep,
                    market_id: markets[0],
                    isNew: true,
                });

            }
            await this.marketingLeadRepository.create(marketingLead);


            const salesChannelMessage =
                `New User Register From React site \n` +
                `referred by: ${referral_from ? referral_from : 'None'} \n` +
                (referral_source_name ? `referral source name: ${referral_source_name}\n` : '') +
                `customer name: ${newUser.name}\n` +
                `email: ${email}\n` +
                `phone number: ${phone}\n` +
                `market: ${customer?.markets[0]?.name}\n` +
                `brokerage: ${customer?.brokerages[0]?.name}`;

            await this.slackNotificationServices.SlackNotificationFunction(salesChannelMessage, 'sales')

            if (first_name && (registerCustomer.email || registerCustomer.phone)) {
                const createContactDTO = new CreateContactDTO()
                createContactDTO.first_name = first_name;
                createContactDTO.last_name = last_name;
                createContactDTO.company_name = "";
                createContactDTO.customer_id = newUser.id;
                createContactDTO.email = registerCustomer.email;
                createContactDTO.email_intent = email_intent ? email_intent : "all";
                createContactDTO.email_type = email_type;
                createContactDTO.phone_number = registerCustomer.phone;
                createContactDTO.phone_type = "primary";

                await this.contactService.addContact(createContactDTO, true, true);
            }

            if (newUser && newUser.id && referral_from == "affiliate" && referral_source_id) {
                await this.affiliateService.addAffiliateReferral(referral_source_id, newUser.id);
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

    async updateCustomer(id: number, updateCustomer: UpdateCustomerRequestDTO) {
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
            email_type,
            email_intent,
            is_deleted,
            website_url,
            license_number,
        } = updateCustomer;

        try {
            const customerUserNameExist = await this.customerRepository.getOne({ username: username, company_id: 2 });
            if (customerUserNameExist && customerUserNameExist.id != id) {
                throw new BadRequestException("Username already exsists");
            }
            const customerExist: Customer = await this.customerRepository.getOne({ id });
            if (!customerExist) {
                throw new NotFoundException("User not found");
            } else {
                if (photo_filename)
                    customerExist.photo_filename = photo_filename

                if (logo_filename)
                    customerExist.logo_filename = logo_filename


                // if (city)
                customerExist.city = city

                // if (zip_code)
                customerExist.zip_code = zip_code

                // if (state)
                customerExist.state = state

                if (username)
                    customerExist.username = username

                if (email)
                    customerExist.email = email

                if (phone)
                    customerExist.phone = phone

                if (first_name)
                    customerExist.first_name = first_name

                if (last_name)
                    customerExist.last_name = last_name

                if (first_name && last_name) {
                    customerExist.name = first_name + " " + last_name;
                }
                // if (address)
                customerExist.address = address

                if (mls_login || mls_login == "")
                    customerExist.mls_login = mls_login

                if (mls_password || mls_password == "") customerExist.mls_password = mls_password;

                if (is_deleted || is_deleted == 0) customerExist.is_deleted = is_deleted;
                if (website_url || website_url !== "") customerExist.website_url = website_url;
                if (license_number || license_number == "") customerExist.license_number = license_number;
            }

            if (brokerage && brokerage.length > 0) {
                let brokerageArr = [];
                brokerage.map((broker) => {
                    let brokerage = new Brokerage();
                    brokerage.id = broker;
                    brokerageArr.push(brokerage)
                })
                customerExist.brokerages = brokerageArr
            }


            if (markets && markets.length > 0) {
                let marketArr = [];
                markets.map((marketSave) => {
                    const market = new Market();
                    market.id = marketSave;
                    marketArr.push(market)
                })

                customerExist.markets = marketArr

            }
            const newUserUpdated = await this.customerRepository.create(customerExist);

            const newUser = await this.customerRepository.getOne({ id: newUserUpdated.id }, null, ["markets"]);


            if (updateCustomer.contact_id) {
                const updateContactDTO = new UpdateContactDTO()

                if (first_name)
                    updateContactDTO.first_name = first_name;

                if (last_name)
                    updateContactDTO.last_name = last_name;

                if (updateContactDTO.email_contact_id && email)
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

                await this.contactService.updateContact(updateCustomer.contact_id, updateContactDTO)
            }
            return newUser;


        } catch (error) {
            if (error.code === "ER_DUP_ENTRY") {
                throw new ValidationException([ValidationErrorMessage.DuplicateUser]);
            } else if (error.status === 400) {
                throw new BadRequestException(error.message);
            } else {
                console.error(error)
                throw new InternalServerErrorException(error.message);
            }
        }
    }

    public async updatePassword(userId: number, requestData: UpdatePasswordRequestDTO): Promise<MessageResponseDTO> {
        const { old_password, new_password } = requestData;

        const customer = await this.customerRepository.getOneById(userId);
        if (old_password === new_password) {
            throw new BadRequestException("This password already used.");
        }


        if (customer) {
            const isValidPassword: boolean = await Password.verify(
                requestData.old_password,
                customer.password_hash
            );


            if (isValidPassword) {
                const { affected } = await this.customerService.updatePassword(
                    customer,
                    requestData.new_password
                );

                if (affected === 0) {
                    throw new InternalServerErrorException("Password update failed");
                }

                await this.cacheService.delete(
                    `${commonConstants.password_reset_cache_prefix}:${customer.id}`
                );
            } else {

                throw new BadRequestException("Old password is Invalid");
            }
        }
        if (!customer) {
            throw new NotFoundException("Sorry, User not found with provided email");
        }

        const response: MessageResponseDTO = {
            message: "You have successfully updated your password. Please login",
        };
        return response;
    }

    async deleteCustomer(id: number): Promise<MessageResponseDTO> {
        try {
            const customer = await this.customerRepository.getOne({ id });
            if (!customer) {
                throw new NotFoundException("User not found");
            }

            const [listings, count] = await this.listingRepository.getAll({ customer_id: customer.id, order_class: Not('child_order') });
            const PENDING_BILLING_STATUSES = [
                BillingStatus.NEEDS_BILLING,
                BillingStatus.NEEDS_INVOICE,
                BillingStatus.INVOICED,
                BillingStatus.NEEDS_REFUND,
            ];

            if (listings.some(listing => PENDING_BILLING_STATUSES.includes(listing.billing_status as BillingStatus))) {
                throw new BadRequestException(
                    "Customer account cannot be deleted due to pending payments or pending refunds."
                );
            }

            if (listings.some(listing => listing.status !== Status.CLOSED && listing.status !== Status.CANCELLED)) {
                throw new BadRequestException(
                    "Customer cannot be deleted while listings are active."
                );
            }

            const activeInventoryCount = await this.inventoryItemRepo.count({
                where: {
                    owner_id: customer.id,
                    listing_has_inventory_item: { end_ts: IsNull() }
                },
                relations: ['listing_has_inventory_item']
            });

            if (activeInventoryCount > 0) {
                throw new BadRequestException(
                    "Customer cannot be deleted while inventory items are assigned to active listings."
                );
            }

            const childAccounts = await this.customerRepository.getChildAccountsForCustomer(id);
            if (childAccounts?.length > 0) {
                for (const account of childAccounts) {
                    account.trans_coord = 0;
                    await this.customerRepository.create(account);
                }
            }

            customer.is_disabled = 1;
            customer.username = `deleted_${customer.id}`;
            //customer.trans_coord = 0;
            customer.mls_login = null;
            customer.mls_password = null;
            await this.customerRepository.create(customer);
            await this.noteService.createCustomerLog(
                `Customer account (ID: ${customer.id}, Name: ${customer.name} , Username: ${customer.username}) has been deleted.`,
                customer.id,
                null
            );
            return { message: "Customer deleted successfully." };
        } catch (error) {
            if (error instanceof HttpException) {
                throw error;
            }
            throw new InternalServerErrorException("An unexpected error occurred while deleting the customer.");
        }
    }
}
