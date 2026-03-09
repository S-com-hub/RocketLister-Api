import {IBaseRepository} from 'src/core/repository/interface';
import { ContactEmail } from '../entities/en-contact-email.entity';
import { Contact } from '../entities/en-contact.entity';
export const ContactEmailRepositoryInterface = 'IContactEmailRepository';

export interface IContactEmailRepository extends IBaseRepository<ContactEmail>  {}
