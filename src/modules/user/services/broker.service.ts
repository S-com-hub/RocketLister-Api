import { BadRequestException, Inject, Injectable, InternalServerErrorException } from '@nestjs/common';
import { IPagination } from 'src/core/pagination';
import { PaginatedDataDTO } from 'src/core/pagination/dtos/paginated-data.dto';
import { CreateContactDTO } from 'src/modules/contact/dto/createContact.dto';
import { UpdateContactDTO } from 'src/modules/contact/dto/updateContact.dto';
import { ContactService } from 'src/modules/contact/services/contact.service';
import { FileStoreService } from 'src/modules/file-store/services/file-store.service';
import { CreateBrokerageDTO } from '../dto/createBrokerage.dto';
import { Brokerage } from '../entities/brokerage.entity';
import { BrokeragesRepository } from '../repositories/brokerage.repository';
import { CustomersRepository } from '../repositories/customer.repository';

@Injectable()
export class BrokerService {
    constructor(
        @Inject(CustomersRepository.name)
        private readonly customerRepository: CustomersRepository,
        @Inject(BrokeragesRepository.name)
        private readonly brokeragesRepository: BrokeragesRepository,
        private readonly fileStoreService: FileStoreService,
        private readonly contactService: ContactService
    ) {}

    async getBrokerageList(search: string, market_id: number, pagination: IPagination): Promise<PaginatedDataDTO<Brokerage>> {
        try {
            const result = await this.brokeragesRepository.getBrokerageList(pagination, search, market_id);

            pagination.totalPages = Math.floor(result.total / pagination.limit);
            pagination.totalCount = result.total;
            pagination.skip = (Number(pagination.page) - 1) * pagination.limit;

            return {
                list: result.data,
                _meta: pagination,
            };
        } catch (error) {
            throw new InternalServerErrorException(error.message);
        }
    }

    async getBrokerageById(brokerageId: any) {
        try {
            return await this.brokeragesRepository.getOne({ id: brokerageId }, null,
                [
                    "customers",
                    "discount",
                    "discount.product_variant_discount",
                    "discount.product_variant_discount.product_variant_price",
                    "discount.package_product_variant_discount",
                    "discount.package_product_variant_discount.package_product_variant_price",
                    "discount.package_product_variant_discount.package_product_variant_price.product_variant_price",
                    "discount.package_product_variant_discount.package_product_variant_price.product_variant_price.product",
                    "discount.package_product_variant_discount.package_product_variant_price.packages",
                    "packages",
                    "packages.package_has_product_variant",
                    "packages.package_has_product_variant.product_variant_price",
                    "packages.package_has_product_variant.product_variant_price.product",
                    "contactBrokerageEmail",
                    "contactBrokerageEmail.contactEmail",
                    "contactBrokerageEmail.contactEmail.contact",
                    "contactBrokerageEmail.contactEmail.contact.contactPhone"
                ]);
        } catch (error) {
            throw new InternalServerErrorException(error.message);
        }
    }

    async getBrokerageListById(brokerageId: number) {
        try {
            const response = await this.customerRepository.getAll({ brokerage_id: brokerageId });
            return response[0];
        } catch (error) {
            throw new InternalServerErrorException(error.message);
        }
    }

    async updateBrokerage(updateBrokerageDTO: CreateBrokerageDTO, brokerageId: number) {
        try {
            let brokerage = new Brokerage();

            let brokerageIn = await this.brokeragesRepository.getOne({ id: brokerageId });

            if (!brokerageIn) {
                throw new BadRequestException("Brokerage not found");
            }

            if (updateBrokerageDTO.name) {
                const brokerageExist = await this.brokeragesRepository.getOne({ name: updateBrokerageDTO.name });
                
                if (brokerageExist && brokerageIn.name != updateBrokerageDTO.name) {
                    throw new BadRequestException("Brokerage already exists");
                } else

                    brokerageIn.name = updateBrokerageDTO.name;
            }


            if (updateBrokerageDTO.city)
                brokerageIn.city = updateBrokerageDTO.city;

            if (updateBrokerageDTO.state)
                brokerageIn.state = updateBrokerageDTO.state

            if (updateBrokerageDTO.email)
                brokerageIn.email = updateBrokerageDTO.email;

            if (updateBrokerageDTO.email)
                brokerageIn.email = updateBrokerageDTO.email;

            if (updateBrokerageDTO.market_id)
                brokerageIn.market_id = updateBrokerageDTO.market_id;

            if (updateBrokerageDTO.icon)
                brokerageIn.icon = updateBrokerageDTO.icon;


            if (updateBrokerageDTO.zipcode)
                brokerageIn.zipcode = updateBrokerageDTO.zipcode;

            if (updateBrokerageDTO.address)
                brokerageIn.address = updateBrokerageDTO.address;

            if (updateBrokerageDTO.phone)
                brokerageIn.phone = updateBrokerageDTO.phone;

            brokerage = await this.brokeragesRepository.create(brokerageIn);

            if (updateBrokerageDTO.contact_id) {
                const updateContactDTO = new UpdateContactDTO()

                if (updateBrokerageDTO.first_name)
                    updateContactDTO.first_name = updateBrokerageDTO.first_name;

                if (updateBrokerageDTO.last_name)
                    updateContactDTO.last_name = updateBrokerageDTO.last_name;

                if (updateBrokerageDTO.email)
                    updateContactDTO.email_contact_id = updateBrokerageDTO.email_contact_id;
                updateContactDTO.email = updateBrokerageDTO.email;

                if (updateBrokerageDTO.type)
                    updateContactDTO.email_contact_id = updateBrokerageDTO.email_contact_id;
                updateContactDTO.email_type = updateBrokerageDTO.type;


                if (updateBrokerageDTO.intent)
                    updateContactDTO.brokerage_email_id = updateBrokerageDTO.brokerage_email_id;
                updateContactDTO.email_intent = updateBrokerageDTO.intent;

                if (updateBrokerageDTO.phone)
                    updateContactDTO.phone_contact_id = updateBrokerageDTO.phone_contact_id;
                updateContactDTO.phone_number = updateBrokerageDTO.phone;

                await this.contactService.updateContact(updateBrokerageDTO.contact_id, updateContactDTO)
            } else {
                if (brokerage.name && (updateBrokerageDTO.email || updateBrokerageDTO.phone)) {
                    const createContactDTO = new CreateContactDTO()
                    createContactDTO.first_name = brokerage?.name?.split(' ')[0];
                    createContactDTO.last_name = brokerage?.name?.split(' ')[1];
                    createContactDTO.company_name = updateBrokerageDTO.company_name;
                    createContactDTO.brokerage_id = brokerage.id;
                    createContactDTO.email = updateBrokerageDTO.email;
                    createContactDTO.email_intent = updateBrokerageDTO.intent;
                    createContactDTO.email_type = updateBrokerageDTO.type;
                    createContactDTO.phone_number = updateBrokerageDTO.phone;
                    createContactDTO.phone_type = "primary";
                    createContactDTO.brokerage_id = brokerage.id;

                    await this.contactService.addContact(createContactDTO)
                }
            }

            return brokerage;

        } catch (error) {
            throw error
        }

    }

    async createBrokerage(createBrokerageDTO: CreateBrokerageDTO) {
        try {
            let brokerage = new Brokerage();

            const brokerageExist = await this.brokeragesRepository.getOne({ name: createBrokerageDTO.name });
            

            if (brokerageExist) {
                throw new BadRequestException("Brokerage already exists");
            }

            brokerage.name = createBrokerageDTO.name;
            brokerage.city = createBrokerageDTO.city;
            brokerage.state = createBrokerageDTO.state;
            brokerage.email = createBrokerageDTO.email;
            brokerage.market_id = createBrokerageDTO.market_id;
            brokerage.icon = createBrokerageDTO.icon;
            brokerage.zipcode = createBrokerageDTO.zipcode;
            brokerage.phone = createBrokerageDTO.phone;
            brokerage.address = createBrokerageDTO.address;
            brokerage.createdAt = new Date();

            brokerage = await this.brokeragesRepository.create(brokerage);

            if (createBrokerageDTO.first_name && (createBrokerageDTO.email || createBrokerageDTO.phone)) {
                
                const createContactDTO = new CreateContactDTO()
                createContactDTO.first_name = createBrokerageDTO.first_name;
                createContactDTO.last_name = createBrokerageDTO.last_name;
                createContactDTO.company_name = createBrokerageDTO.name;
                createContactDTO.brokerage_id = brokerage.id;
                createContactDTO.email = createBrokerageDTO.email;
                createContactDTO.email_intent = createBrokerageDTO.intent;
                createContactDTO.email_type = createBrokerageDTO.type;
                createContactDTO.phone_number = createBrokerageDTO.phone;
                createContactDTO.phone_type = "primary";
                createContactDTO.brokerage_id = brokerage.id;

                await this.contactService.addContact(createContactDTO)
            }

            return brokerage;
        } catch (error) {
            throw error
        }
    }

    async uploadBrokerageIcon(image: Express.Multer.File): Promise<any> {
        try {
            return await this.fileStoreService.uploadImage(image);
        } catch (error) {
            throw error
        }
    }

    async removeBrokerage(brokerageId: number): Promise<any> {
        try {
            const brokerage = await this.brokeragesRepository.getOne({where: {brokerageId}});

            if (brokerage) {
                const brokerageDeleted = await this.brokeragesRepository.update(brokerageId, { is_deleted: 1 });
            } else {
                throw new BadRequestException("Brokerage not found")
            }
        } catch (error) {
            throw error
        }
    }
}
