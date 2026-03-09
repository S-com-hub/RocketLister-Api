import {IBaseRepository} from 'src/core/repository/interface';
import { StorageLocation } from '../entities/storage_location.entity';
export const UserRepositoryInterface = 'IStorageLocationRepository';

export interface IStorageLocationRepository extends IBaseRepository<StorageLocation>  {

}