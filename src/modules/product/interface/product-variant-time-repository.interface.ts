import {IBaseRepository} from 'src/core/repository/interface';
import { ProductVariantTime } from '../entities/product-variant-time.entity';
export const ProductVariantPriceInterface = 'IProductVariantPriceRepository';

export interface IProductVariantTimeRepository extends IBaseRepository<ProductVariantTime>  {}
