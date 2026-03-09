import {IBaseRepository} from 'src/core/repository/interface';
import { OrderItem } from '../entities/order-item.entity';
export const UserRepositoryInterface = 'ICustomerRepository';

export interface IOrderItemRepository extends IBaseRepository<OrderItem>  {

 
  
}
