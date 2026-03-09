import {IBaseRepository} from 'src/core/repository/interface';
import { DiscountCode } from "../entities/discount-code.entity";
export const UserRepositoryInterface = 'ICustomerRepository';

export interface IDiscountCodeRepository extends IBaseRepository<DiscountCode>  {

 
  
}
