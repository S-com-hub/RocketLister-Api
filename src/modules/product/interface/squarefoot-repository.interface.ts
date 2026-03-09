import {IBaseRepository} from 'src/core/repository/interface';
import { ProductPhoto } from '../entities/product-photos.entity';
import { Product } from '../entities/product.entity';
import { SquareFoot } from '../entities/squarefoot.entity';
export const ProductInterface = 'IProductRepository';

export interface ISquareFootRepository extends IBaseRepository<SquareFoot>  {}
