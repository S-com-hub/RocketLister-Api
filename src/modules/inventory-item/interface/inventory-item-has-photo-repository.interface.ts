
import { IBaseRepository } from 'src/core/repository/interface';
import { InventoryItemHasPhoto } from '../entities/inventory-item-has-photo.entity';
import { InventoryItemTypeHasPhoto } from '../entities/inventory-item-type-has-photo.entity';
export const IInventoryItemHasPhotoRepositoryInterface = 'IInventoryItemHasPhotoRepository';

export interface IInventoryItemHasPhotoRepository extends IBaseRepository<InventoryItemHasPhoto>  {

}
