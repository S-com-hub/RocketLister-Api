import {IBaseRepository} from 'src/core/repository/interface';
import { InventoryItem } from '../entities/inventory-item.entity';
export const UserRepositoryInterface = 'IInventoryItemRepository';

export interface IInventoryItemRepository extends IBaseRepository<InventoryItem>  {

 
  
}
