import {IBaseRepository} from 'src/core/repository/interface';
import { CartItem } from '../entities/cart.entity';
export const UserRepositoryInterface = 'ICustomerRepository';

export interface ICartItemRepository extends IBaseRepository<CartItem>  {

}
