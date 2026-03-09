import {IBaseRepository} from 'src/core/repository/interface';
import { Photo } from '../../entities/photo.entity';
export const PhotoRepositoryInterface = 'IPhotoRepository';

export interface IPhotoRepository extends IBaseRepository<Photo>  {}
