import {IBaseRepository} from 'src/core/repository/interface';
import { ProductPhoto } from '../entities/product-photos.entity';
import { Product } from '../entities/product.entity';
export const ProductInterface = 'IProductRepository';

export interface IProductRepository extends IBaseRepository<Product>  {}
