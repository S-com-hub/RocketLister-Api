import {Inject, Injectable, NotFoundException} from '@nestjs/common';
import {IPagination} from 'src/core/pagination';
import {PaginatedDataDTO} from 'src/core/pagination/dtos/paginated-data.dto';
import {CreateContactDTO} from 'src/modules/contact/dto/createContact.dto';
import {UpdateContactDTO} from 'src/modules/contact/dto/updateContact.dto';
import {ContactService} from 'src/modules/contact/services/contact.service';
import {FileStoreService} from 'src/modules/file-store/services/file-store.service';
import {CreateTitleComapnyDTO} from '../dto/createTitleCompany.dto';
import {TitleCompany} from '../entities/title-company.entity';
import {TitleCompanysRepository} from '../repositories/title-company.repository';

@Injectable()
export class TitleCompanyService {

    constructor(
        @Inject(TitleCompanysRepository.name)
        private readonly titleCompanyRepository: TitleCompanysRepository,
        private readonly fileStoreService: FileStoreService,
        private readonly contactService: ContactService
    ) {
    }

    async createTitleCompany(createTitleCompanyDTO: CreateTitleComapnyDTO) {
        try {
            const titleCompany = await this.titleCompanyRepository.create(createTitleCompanyDTO);

            if (createTitleCompanyDTO.first_name && (createTitleCompanyDTO.email || createTitleCompanyDTO.phone)) {
                
                const createContactDTO = new CreateContactDTO()
                createContactDTO.first_name = createTitleCompanyDTO.first_name;
                createContactDTO.last_name = createTitleCompanyDTO.last_name;
                createContactDTO.company_name = createTitleCompanyDTO.name;
                createContactDTO.title_company_id = titleCompany.id;
                createContactDTO.email = createTitleCompanyDTO.email;
                createContactDTO.email_intent = createTitleCompanyDTO.intent;
                createContactDTO.email_type = createTitleCompanyDTO.type;
                createContactDTO.phone_number = createTitleCompanyDTO.phone;
                createContactDTO.phone_type = "primary";

                await this.contactService.addContact(createContactDTO)
            }

            return titleCompany
        } catch (error) {
            throw error;
        }
    }

    async getTitleCompanyById(titleCompanyId: any) {
        try {
            return await this.titleCompanyRepository.getOne({ id: titleCompanyId }, null, ["contactTitleCompanyEmail",
                "contactTitleCompanyEmail.contactEmail",
                "contactTitleCompanyEmail.contactEmail.contact",
                "contactTitleCompanyEmail.contactEmail.contact.contactPhone"])
        } catch (error) {
            throw error;
        }
    }

    async updateTitleCompany(titleCompanyId: number, createTitleCompanyDTO: CreateTitleComapnyDTO) {
        try {
            const {first_name ,last_name,...titleCompanyData}=createTitleCompanyDTO
            const titleCompany = await this.titleCompanyRepository.getOne({ id: titleCompanyId });
            if (titleCompany) {
                //todo, fix this to only use necessary data
                // this fails because DTO includes data that is not in database
                // Example: first_name
            await this.titleCompanyRepository.update(titleCompanyId, titleCompanyData);

                if (createTitleCompanyDTO.contact_id) {
                    const updateContactDTO = new UpdateContactDTO()

                    if (createTitleCompanyDTO.first_name)
                        updateContactDTO.first_name = createTitleCompanyDTO.first_name;

                    if (createTitleCompanyDTO.last_name)
                        updateContactDTO.last_name = createTitleCompanyDTO.last_name;

                    if (createTitleCompanyDTO.email)
                        updateContactDTO.email_contact_id = createTitleCompanyDTO.email_contact_id;
                    updateContactDTO.email = createTitleCompanyDTO.email;

                    if (createTitleCompanyDTO.type)
                        updateContactDTO.email_contact_id = createTitleCompanyDTO.email_contact_id;
                    updateContactDTO.email_type = createTitleCompanyDTO.type;


                    if (createTitleCompanyDTO.intent)
                        updateContactDTO.title_company_email_id = createTitleCompanyDTO.title_company_email_id;
                    updateContactDTO.email_intent = createTitleCompanyDTO.intent;

                    if (createTitleCompanyDTO.phone)
                        updateContactDTO.phone_contact_id = createTitleCompanyDTO.phone_contact_id;
                    updateContactDTO.phone_number = createTitleCompanyDTO.phone;

                    await this.contactService.updateContact(createTitleCompanyDTO.contact_id, updateContactDTO)
                }
            } else {
                throw new NotFoundException('Title Company not found')
            }
        } catch (error) {
            throw error;
        }
    }

    async deleteTitleCompany(titleCompanyId: number) {
        try {
            return await this.titleCompanyRepository.update(titleCompanyId, { is_deleted: 1 })
        } catch (error) {
            throw error;
        }
    }

    async getTitleCompanyList(search: string, marketId: number, pagination: IPagination,): Promise<PaginatedDataDTO<TitleCompany>> {
        try {
            const result = await this.titleCompanyRepository.getTitleCompanyList(pagination, search, marketId);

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

    async uploadTitleCompanyIcon(image: Express.Multer.File): Promise<any> {
        try {
            return await this.fileStoreService.uploadImage(image);
        } catch (error) {
            throw error
        }
    }

}
