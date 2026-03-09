import {IBaseRepository} from 'src/core/repository/interface';
import { ProductPhoto } from '../entities/product-photos.entity';
import { ProductVariantPrice } from '../entities/product-variant-price.entity';
import { Product } from '../entities/product.entity';
export const ProductVariantPriceInterface = 'IProductVariantPriceRepository';

export interface IProductVariantPriceRepository extends IBaseRepository<ProductVariantPrice>  {}
