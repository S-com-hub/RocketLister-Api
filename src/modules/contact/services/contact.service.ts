import { BadRequestException, Inject, NotFoundException } from "@nestjs/common";
import { IPagination } from "src/core/pagination";
import { In } from "typeorm";
import { CreateContactDTO } from "../dto/createContact.dto";
import { UpdateContactDTO } from "../dto/updateContact.dto";
import { Contact } from "../entities/en-contact.entity";
import { ContactBrokerageEmailsRepository } from "../repositories/en-brokerage-email.repository";
import { ContactEmailsRepository } from "../repositories/en-contact-email.repository";
import { ContactPhonesRepository } from "../repositories/en-contact-phone.repository";
import { ContactsRepository } from "../repositories/en-contact.repository";
import { ContactCustomerEmailsRepository } from "../repositories/en-customer-email.repository";
import { ContactTitleCompanyEmailsRepository } from "../repositories/en-title-company-email.repository";
import { SetPrimaryContactDTO } from "../dto/setPrimaryContact.dto";
import { MarketingLeadRepository } from "src/modules/user/repositories/marketing-lead.repository";
import { MarketingLeads } from "src/modules/user/entities/marketing-lead.entity";
import { SlackNotificationServices } from "src/modules/slack-notification/services/slack-notification.service";
import { CreateEnquiryDTO } from "../dto/createEnquiry.dto";
import { NoteService } from "src/modules/note/services/note.service";
import { CustomersRepository } from "../../user/repositories/customer.repository";
import configuration from "../../../core/config/configuration";
import { RequestQuoteDTO } from "../dto/requestQuote.dto";
import { EmailService } from "src/modules/email/services/email.service";

export class ContactService {
    constructor(
        @Inject(ContactEmailsRepository.name)
        private readonly contactEmailsRepository: ContactEmailsRepository,
        @Inject(ContactPhonesRepository.name)
        private readonly contactPhonesRepository: ContactPhonesRepository,
        @Inject(ContactsRepository.name)
        private readonly contactsRepository: ContactsRepository,
        @Inject(ContactCustomerEmailsRepository.name)
        private readonly contactCustomerEmailsRepository: ContactCustomerEmailsRepository,
        @Inject(ContactBrokerageEmailsRepository.name)
        private readonly contactBrokerageEmailsRepository: ContactBrokerageEmailsRepository,
        @Inject(ContactTitleCompanyEmailsRepository.name)
        private readonly contactTitleCompanyEmailsRepository: ContactTitleCompanyEmailsRepository,
        @Inject(MarketingLeadRepository.name)
        private readonly marketingLeadRepository: MarketingLeadRepository,
        @Inject(SlackNotificationServices)
        private readonly slackNotificationServices: SlackNotificationServices,
        @Inject(NoteService)
        private readonly noteService: NoteService,
        @Inject(CustomersRepository.name)
        private readonly customersRepository: CustomersRepository,
        private readonly emailService: EmailService,
    ) {
    }

    // find all listings
    async getContact(pagination: IPagination, userId: number, brokerage_id: number, titleCompanyId: number) {
        try {
            let ContactList: [any[], number];
            let result: any;
            const selectArray = ["contactEmail", "contactEmail.contact", "contactEmail.contact.contactPhone"];
            if (userId) {
                ContactList = await this.contactCustomerEmailsRepository.getAll({ customer_id: userId }, null, selectArray, null, pagination);
            } else if (brokerage_id) {
                ContactList = await this.contactBrokerageEmailsRepository.getAll({ brokerage_id }, null, selectArray, null, pagination);
            } else if (titleCompanyId) {
                ContactList = await this.contactTitleCompanyEmailsRepository.getAll({ title_company_id: titleCompanyId }, null, selectArray, null, pagination);
            }

            result = ContactList[0];
            pagination.totalPages = Math.floor(ContactList[1] / pagination.limit);
            pagination.totalCount = ContactList[1];

            return {
                list: result,
                _meta: pagination,
            };
        } catch (error) {
            throw error;
        }
    }

    async addContact(createContactDTO: CreateContactDTO, primary?: boolean, defaultContact?: boolean) {
        try {
            let contactSaved: Contact;
            let creationDate = new Date();
            if (!createContactDTO.contact_id) {
                const contactEn = new Contact();

                contactEn.first_name = createContactDTO.first_name;
                contactEn.last_name = createContactDTO.last_name;
                contactEn.company_name = createContactDTO.company_name;
                contactEn.created_at = creationDate;
                contactEn.updated_at = creationDate;
                contactEn.primary = primary ? 1 : 0;
                contactEn.default = defaultContact ? 1 : 0;

                contactSaved = await this.contactsRepository.create(contactEn);

            } else {
                contactSaved = await this.contactsRepository.getOneById(createContactDTO.contact_id);
            }

            if (contactSaved) {
                if (createContactDTO.email) {
                    const contactEmalSaved = await this.contactEmailsRepository.create({
                        contact_id: contactSaved.id,
                        email: createContactDTO.email,
                        email_type: createContactDTO.email_type
                    });

                    if (createContactDTO.customer_id) {
                        await this.contactCustomerEmailsRepository.create({
                            email_id: contactEmalSaved.id,
                            customer_id: createContactDTO.customer_id,
                            email_intent: createContactDTO.email_intent
                        });

                    } else if (createContactDTO.brokerage_id) {
                        await this.contactBrokerageEmailsRepository.create({
                            email_id: contactEmalSaved.id,
                            brokerage_id: createContactDTO.brokerage_id,
                            email_intent: createContactDTO.email_intent
                        });

                    } else if (createContactDTO.title_company_id) {
                        await this.contactTitleCompanyEmailsRepository.create({
                            email_id: contactEmalSaved.id,
                            title_company_id: createContactDTO.title_company_id,
                            email_intent: createContactDTO.email_intent
                        });

                    }
                }
                if (createContactDTO.phone_number) {
                    const phone = createContactDTO.phone_number.replace(/\D/g, "");
                    await this.contactPhonesRepository.create({
                        contact_id: contactSaved.id,
                        phone_number: phone,
                        phone_type: createContactDTO.phone_type ? createContactDTO.phone_type : ""
                    });
                }

                return await this.contactsRepository.getOneById(contactSaved.id, null, [
                    "contactEmail",
                    "contactEmail.contactBrokerageEmail",
                    "contactEmail.contactCustomerEmail",
                    "contactEmail.contactTitleCompanyEmail",
                    "contactPhone"
                ]);
            } else {
                throw new BadRequestException("Contact not found");
            }

        } catch (error) {
            throw error;
        }
    }

    async updateContact(contact_id: number, updateContactDTO: UpdateContactDTO) {
        try {

            const contactUpdate = await this.contactsRepository.getOne({ id: contact_id });
            if (!contactUpdate) {
                throw new NotFoundException("Contact not found");
            }

            const contactEn = new Contact();

            if (contactUpdate.first_name)
                contactUpdate.first_name = updateContactDTO.first_name;

            if (contactUpdate.first_name)
                contactUpdate.last_name = updateContactDTO.last_name;

            if (contactUpdate.company_name)
                contactUpdate.company_name = updateContactDTO.company_name;

            contactEn.updated_at = new Date();

            const contactSaved = await this.contactsRepository.create(contactUpdate);
            if (contactSaved) {

                if (updateContactDTO.email && updateContactDTO.email_contact_id) {
                    await this.contactEmailsRepository.update(updateContactDTO.email_contact_id, { email: updateContactDTO.email });

                }
                if (updateContactDTO.email_type && updateContactDTO.email_contact_id) {
                    await this.contactEmailsRepository.update(updateContactDTO.email_contact_id, { email_type: updateContactDTO.email_type });

                }

                if (updateContactDTO.phone_number && updateContactDTO.phone_contact_id) {
                    const contactPhoneSaved = await this.contactPhonesRepository.update(updateContactDTO.phone_contact_id, {
                        phone_number: updateContactDTO.phone_number,
                        phone_type: updateContactDTO.phone_type ? updateContactDTO.phone_type : ""
                    });
                } else if (updateContactDTO.phone_number) {
                    const contactPhoneSaved = await this.contactPhonesRepository.create({
                        contact_id: contactSaved.id,
                        phone_number: updateContactDTO.phone_number,
                        phone_type: updateContactDTO.phone_type ? updateContactDTO.phone_type : ""
                    });

                }

                if (updateContactDTO.email_intent) {
                    if (updateContactDTO.customer_email_id) {

                        await this.contactCustomerEmailsRepository.update(updateContactDTO.customer_email_id, { email_intent: updateContactDTO.email_intent });
                    } else if (updateContactDTO.brokerage_email_id) {
                        await this.contactBrokerageEmailsRepository.update(updateContactDTO.brokerage_email_id, { email_intent: updateContactDTO.email_intent });
                    } else if (updateContactDTO.title_company_email_id) {
                        await this.contactTitleCompanyEmailsRepository.update(updateContactDTO.title_company_email_id, { email_intent: updateContactDTO.email_intent });
                    }
                }

            }

        } catch (error) {
            throw error;
        }
    }

    async setPrimaryContact(primaryContactDTO: SetPrimaryContactDTO): Promise<Promise<any>> {
        const [cces] = await this.contactCustomerEmailsRepository.getAll(
            { customer_id: primaryContactDTO.customer_id },
            undefined,
            ['contactEmail', 'contactEmail.contact']
        );
        const contactIds: number[] = cces
            .filter(item => item.contactEmail?.contact?.id)
            .map((item) => item.contactEmail.contact.id);
        await this.contactsRepository.updateAll(contactIds, { primary: 0 });
        return this.contactsRepository.update(primaryContactDTO.contact_id, { primary: 1 });
    }

    async deleteContact(contact_id: number) {
        try {
            const contact = await this.contactsRepository.getOne({ id: contact_id }, undefined, []);
            if (!contact) {
                throw new NotFoundException("Contact not found");
            } else {
                if (contact.primary) {
                    const [ces] = await this.contactEmailsRepository.getAll({ contact_id });
                    const cce = await this.contactCustomerEmailsRepository.getOne({ email_id: In(ces.map(ce => ce.id)) });
                    const [cces] = await this.contactCustomerEmailsRepository.getAll(
                        { customer_id: cce.customer_id },
                        undefined,
                        ['contactEmail', 'contactEmail.contact']
                    );
                    const defaultContact = cces.find(item => item.contactEmail?.contact?.default) ?? cces[0];
                    if (defaultContact?.contactEmail?.contact?.id) {
                        await this.contactsRepository.update(defaultContact.contactEmail.contact.id, { primary: 1 });
                    }
                }
                return await this.contactsRepository.remove(contact_id);
            }

        } catch (error) {
            throw error;
        }
    }

    async getContactById(contact_id: number) {
        try {

            const contactUpdate = await this.contactsRepository.getOne({ id: contact_id }, null, [
                "contactEmail",
                "contactPhone",
                "contactEmail.contactBrokerageEmail",
                "contactEmail.contactCustomerEmail",
                "contactEmail.contactTitleCompanyEmail"
            ]);
            if (!contactUpdate) {
                throw new NotFoundException("Contact not found");
            } else {
                return contactUpdate;
            }

        } catch (error) {
            throw error;
        }
    }

    async createEnquiry(createEnquiryDTO: CreateEnquiryDTO) {
        try {
            const marketsName = {
                "Phoenix": 3,
                "Tuscon": 6,
                "Las Vegas": 4,
                "Denver": 16
            }
            const isHuman = await this.gCaptchaCheck(createEnquiryDTO.captchaToken)
            if (!isHuman) {
                throw new BadRequestException("Not a valid gRecaptcha token");
            }
            let {
                email,
                fullName,
                mobile,
                message,
                serviceLocation,
            } = createEnquiryDTO;

            const [first_name, ...rest] = fullName.trim().split(' ');
            const last_name = rest.join(' ');

            const customer = await this.customersRepository.getOne({
                email, is_deleted: false, is_disabled: false
            });
            const marketingLead = await this.marketingLeadRepository.getOne({email});

            let responseMessage: string;
            if (customer) {
                responseMessage = "In the future please sign in to your account and use the Message Us button to communicate. This form is for potential customers/sales department and may not be seen by our customer service team";
            } else {
                let salesNotification: string;
                if (marketingLead) {
                    salesNotification = `New Message From Lead\n` +
                        `Lead Name: ` + this.slackNotificationServices.inlineCode(fullName, true) +
                        `Email: ` + this.slackNotificationServices.inlineCode(email, true) +
                        `Phone Number: ` + this.slackNotificationServices.inlineCode(mobile, true) +
                        `Message: ` + this.slackNotificationServices.codeBlock(message);
                } else {
                    const marketingLead = new MarketingLeads();
                    marketingLead.first_name = first_name;
                    marketingLead.last_name = last_name;
                    marketingLead.email = email;
                    marketingLead.mobile = mobile;
                    marketingLead.market_id = marketsName[serviceLocation];
                    marketingLead.added_ts = new Date();
                    marketingLead.referral_source = 'none';
                    marketingLead.status = 'prospect';
                    const data = await this.marketingLeadRepository.create(marketingLead);
                    await this.noteService.createMarketingNote(message, data.id);

                    salesNotification = `New Lead from Contact Us Form Submission \n` +
                        `Lead Name: ` + this.slackNotificationServices.inlineCode(fullName, true) +
                        `Email: ` + this.slackNotificationServices.inlineCode(email, true) +
                        `Phone Number: ` + this.slackNotificationServices.inlineCode(mobile, true) +
                        `Message: ` + this.slackNotificationServices.codeBlock(message);
                }

                await this.slackNotificationServices.SlackNotificationFunction(salesNotification, 'sales')
            }

            const customerName = customer ?
                this.slackNotificationServices.dashboardLink('customer', customer, true) :
                this.slackNotificationServices.inlineCode(fullName, true);

            const notificationMessage =
                `New Contact Us Form Submission \n` +
                `referred by: ` + this.slackNotificationServices.inlineCode('Contact Us', true) +
                `customer name: ` + customerName +
                `email: ` + this.slackNotificationServices.inlineCode(email, true) +
                `phone number: ` + this.slackNotificationServices.inlineCode(mobile, true) +
                `Message: ` + this.slackNotificationServices.codeBlock(message);

            await this.slackNotificationServices.SlackNotificationFunction(notificationMessage, 'contact_us')
            let data = {};
            return {data, responseMessage};
        } catch (error) {
            console.error("Error creating enquiry:", error.message);
            throw error;
        }
    }

    async gCaptchaCheck(gToken: string): Promise<boolean> {
        const secretKey = process.env.RECAPTCHA_SECRET_KEY;

        const params = new URLSearchParams();
        params.append('secret', secretKey);
        params.append('response', gToken);

        try {
            const response = await fetch(process.env.GOOGLE_CAPTCHA_SITEVERIFY_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
                body: params.toString(),
            });

            const result = await response.json();

            return result.success === true;
        } catch (error) {
            console.error('reCAPTCHA verification failed:', error);
            return false;
        }
    }

    async requestQuote(requestQuoteDTO: RequestQuoteDTO) {
        return await this.emailService.sendRequestQuote(requestQuoteDTO);
    }

}
