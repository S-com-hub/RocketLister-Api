import {IBaseRepository} from 'src/core/repository/interface';
import { InventoryItemTypeHasPhoto } from '../entities/inventory-item-type-has-photo.entity';
export const InventoryItemTypeRepositoryInterface = 'IInventoryItemTypeRepository';

export interface IInventoryItemTypeHasPhotoRepository extends IBaseRepository<InventoryItemTypeHasPhoto>  {

}
