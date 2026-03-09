import { Repository } from "typeorm";
import { BaseRepository } from 'src/core/repository';
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { ContactPhone } from "../entities/en-contact-phone.entity";
import { IContactPhoneRepository } from "../interfaces/en-contact-phone-repository.interface";

@Injectable()
export class ContactPhonesRepository extends BaseRepository<ContactPhone> implements IContactPhoneRepository {

  constructor(@InjectRepository(ContactPhone) 
    private readonly contactPhoneRepository: Repository<ContactPhone>) {
      super(contactPhoneRepository);
    }

}