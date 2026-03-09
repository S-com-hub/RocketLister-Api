import { Repository } from "typeorm";
import { BaseRepository } from 'src/core/repository';
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Contact } from "../entities/en-contact.entity";
import { IContactRepository } from "../interfaces/en-contact-repository.interface";
import { ContactCustomerEmail } from "../entities/en-customer-email.entity";
import { IContactCustomerEmailRepository } from "../interfaces/en-customer-email-repository.interface";
import { ContactTitleCompanyEmail } from "../entities/en-title-company-email.entity";
import { IContactTitleCompanyEmailRepository } from "../interfaces/en-title-company-email-repository.interface";

@Injectable()
export class ContactTitleCompanyEmailsRepository extends BaseRepository<ContactTitleCompanyEmail> implements IContactTitleCompanyEmailRepository {

  constructor(@InjectRepository(ContactTitleCompanyEmail) 
    private readonly contactTitleCompanyEmailRepository: Repository<ContactTitleCompanyEmail>) {
      super(contactTitleCompanyEmailRepository);
    }

}