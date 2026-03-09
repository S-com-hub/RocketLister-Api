import {IBaseRepository} from 'src/core/repository/interface';
import { ContactCustomerEmail } from '../entities/en-customer-email.entity';
import { ContactTitleCompanyEmail } from '../entities/en-title-company-email.entity';
export const ContactCustomerEmailRepositoryInterface = 'IContactCustomerEmailRepository';

export interface IContactTitleCompanyEmailRepository extends IBaseRepository<ContactTitleCompanyEmail>  {}
