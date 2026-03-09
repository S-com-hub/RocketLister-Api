import {IBaseRepository} from 'src/core/repository/interface';
import { Contact } from '../entities/en-contact.entity';
export const ContactRepositoryInterface = 'IContactRepository';

export interface IContactRepository extends IBaseRepository<Contact>  {}
