import {IBaseRepository} from 'src/core/repository/interface';
import { Affiliate } from '../entities/affiliate.entity';
export const AffiliateRepositoryInterface = 'IAffiliateRepository';

export interface IAffiliateRepository extends IBaseRepository<Affiliate>  {}
