import {IBaseRepository} from 'src/core/repository/interface';
import { ProductType } from '../entities/product-addon-type.entity';
import { ProductPhoto } from '../entities/product-photos.entity';

export interface IProductTypeRepository extends IBaseRepository<ProductType>  {}
