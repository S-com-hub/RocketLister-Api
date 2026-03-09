import {IBaseRepository} from 'src/core/repository/interface';
import { ContactCustomerEmail } from '../entities/en-customer-email.entity';
export const ContactCustomerEmailRepositoryInterface = 'IContactCustomerEmailRepository';

export interface IContactCustomerEmailRepository extends IBaseRepository<ContactCustomerEmail>  {}
