import { Repository } from "typeorm";
import { BaseRepository } from 'src/core/repository';
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Contact } from "../entities/en-contact.entity";
import { IContactRepository } from "../interfaces/en-contact-repository.interface";

@Injectable()
export class ContactsRepository extends BaseRepository<Contact> implements IContactRepository {

  constructor(@InjectRepository(Contact) 
    private readonly contactRepository: Repository<Contact>) {
      super(contactRepository);
    }

}