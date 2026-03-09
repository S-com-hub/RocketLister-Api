import {IBaseRepository} from 'src/core/repository/interface';
import { Order } from '../entities/order.entity';
export const UserRepositoryInterface = 'ICustomerRepository';

export interface IOrderRepository extends IBaseRepository<Order>  {

 
  
}
