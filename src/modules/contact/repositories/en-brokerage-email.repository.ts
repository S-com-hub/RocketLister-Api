import { Repository } from "typeorm";
import { BaseRepository } from 'src/core/repository';
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { ContactBrokerageEmail } from "../entities/en-brokerage-email.entity";
import { IContactBrokerageEmailRepository } from "../interfaces/en-brokerage-email-repository.interface";

@Injectable()
export class ContactBrokerageEmailsRepository extends BaseRepository<ContactBrokerageEmail> implements IContactBrokerageEmailRepository {

  constructor(@InjectRepository(ContactBrokerageEmail) 
    private readonly contactBrokerageEmailRepository: Repository<ContactBrokerageEmail>) {
      super(contactBrokerageEmailRepository);
    }

}