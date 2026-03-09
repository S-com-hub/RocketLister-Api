import {IBaseRepository} from 'src/core/repository/interface';
import { Customer } from "../../entities/customer.entity";
export const UserRepositoryInterface = 'ICustomerRepository';

export interface ICustomerRepository extends IBaseRepository<Customer>  {

 
  
}
