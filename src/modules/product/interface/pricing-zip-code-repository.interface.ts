import {IBaseRepository} from 'src/core/repository/interface';
import { Market } from '../entities/markets.entity';
import { Photo } from '../../user/entities/photo.entity';
import { PricingZipCode } from '../entities/pricing-zip-code.entity';
export const PricingZipCodeRepositoryInterface = 'IPricingZipCodeRepository';

export interface IPricingZipCodeRepository extends IBaseRepository<PricingZipCode>  {}
