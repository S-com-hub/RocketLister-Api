import { Repository } from "typeorm";
import { BaseRepository } from 'src/core/repository';
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { ContactPhone } from "../entities/en-contact-phone.entity";
import { IContactPhoneRepository } from "../interfaces/en-contact-phone-repository.interface";
import { IContactEmailRepository } from "../interfaces/en-contact-email-repository.interface";
import { ContactEmail } from "../entities/en-contact-email.entity";

@Injectable()
export class ContactEmailsRepository extends BaseRepository<ContactEmail> implements IContactEmailRepository {

  constructor(@InjectRepository(ContactEmail) 
    private readonly contactEmailRepository: Repository<ContactEmail>) {
      super(contactEmailRepository);
    }

}