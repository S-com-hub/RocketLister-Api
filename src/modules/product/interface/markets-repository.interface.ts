import {IBaseRepository} from 'src/core/repository/interface';
import { Market } from '../entities/markets.entity';
import { Photo } from '../../user/entities/photo.entity';
export const MarketRepositoryInterface = 'IMarketRepository';

export interface IMarketRepository extends IBaseRepository<Market>  {}
