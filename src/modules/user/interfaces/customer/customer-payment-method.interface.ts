import {IBaseRepository} from 'src/core/repository/interface';
import { CustomerPaymentMethod } from '../../entities/customer-payment-method.entity';
export const UserRepositoryInterface = 'ICustomerRepository';

export interface ICustomerPaymentMethodRepository extends IBaseRepository<CustomerPaymentMethod>  {

  existsByEmailAddress(emailAddress: string): Promise<Boolean>;

  existsByPhoneNumber(phoneNumber: string): Promise<Boolean>;

  existsByUsername(username: string): Promise<Boolean>;
  
}
