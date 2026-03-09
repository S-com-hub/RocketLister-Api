import { Repository } from "typeorm";
import { BaseRepository } from 'src/core/repository';
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Contact } from "../entities/en-contact.entity";
import { IContactRepository } from "../interfaces/en-contact-repository.interface";
import { ContactCustomerEmail } from "../entities/en-customer-email.entity";
import { IContactCustomerEmailRepository } from "../interfaces/en-customer-email-repository.interface";

@Injectable()
export class ContactCustomerEmailsRepository extends BaseRepository<ContactCustomerEmail> implements IContactCustomerEmailRepository {

  constructor(@InjectRepository(ContactCustomerEmail) 
    private readonly contactCustomerEmailsRepository: Repository<ContactCustomerEmail>) {
      super(contactCustomerEmailsRepository);
    }


  async getEmailsRelevantCustomerAndIntent(customerId:any, valuesToSearch:any){
    const result = await this.contactCustomerEmailsRepository
      .createQueryBuilder('en_customer_email')
      .select(["en_customer_email","contactEmail"])
      .leftJoin('en_customer_email.contactEmail', 'contactEmail')
      .where('en_customer_email.customer_id = :customerId',{customerId})
      .andWhere(
        '( '+valuesToSearch.map((value, index) => `FIND_IN_SET(:value${index + 1}, en_customer_email.email_intent) > 0`).join(' OR ')+' )'
      )
      .setParameters(
        valuesToSearch.reduce((params, value, index) => {
          params[`value${index + 1}`] = value;
          return params;
        }, {})
      )
      .getMany();
    
    return  result;
  }
}