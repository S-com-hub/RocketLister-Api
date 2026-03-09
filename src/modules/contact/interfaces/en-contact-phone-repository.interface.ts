import {IBaseRepository} from 'src/core/repository/interface';
import { ContactPhone } from '../entities/en-contact-phone.entity';
export const ContactPhoneRepositoryInterface = 'IContactPhoneRepository';

export interface IContactPhoneRepository extends IBaseRepository<ContactPhone>  {}
