import {IBaseRepository} from 'src/core/repository/interface';
import { ContactBrokerageEmail } from '../entities/en-brokerage-email.entity';
export const ContactBrokerageEmailRepositoryInterface = 'IContactBrokerageEmailRepository';

export interface IContactBrokerageEmailRepository extends IBaseRepository<ContactBrokerageEmail>  {}
