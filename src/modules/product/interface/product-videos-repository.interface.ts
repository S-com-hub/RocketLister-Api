import {IBaseRepository} from 'src/core/repository/interface';
import { ProductVideo } from '../entities/product-video.entity';
export const ProductPhotoInterface = 'IProductPhotoRepository';

export interface IProductVideoRepository extends IBaseRepository<ProductVideo>  {}
