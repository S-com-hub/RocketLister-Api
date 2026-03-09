import {IBaseRepository} from 'src/core/repository/interface';
import { Admin } from '../../entities/admin.entity';
import { CustomerBillingAddress } from '../../entities/customer-billing-address.entity';

export interface ICustomerBillingAddressRepository extends IBaseRepository<CustomerBillingAddress>  {}
