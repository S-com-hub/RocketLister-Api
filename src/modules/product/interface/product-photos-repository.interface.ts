import {IBaseRepository} from 'src/core/repository/interface';
import { ProductPhoto } from '../entities/product-photos.entity';
export const ProductPhotoInterface = 'IProductPhotoRepository';

export interface IProductPhotoRepository extends IBaseRepository<ProductPhoto>  {}
