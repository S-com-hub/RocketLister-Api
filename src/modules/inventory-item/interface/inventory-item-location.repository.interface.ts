import {IBaseRepository} from 'src/core/repository/interface';
import { InventoryItemLocation } from '../entities/inventory-item-location.entity';
import { InventoryItem } from '../entities/inventory-item.entity';
export const UserRepositoryInterface = 'ICustomerRepository';

export interface IInventoryItemLocationRepository extends IBaseRepository<InventoryItemLocation>  {

}
