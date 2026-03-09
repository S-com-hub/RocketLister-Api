import {IBaseRepository} from 'src/core/repository/interface';
import { Package } from '../entities/package.entity';

export interface IPackageRepository extends IBaseRepository<Package>  {
}
