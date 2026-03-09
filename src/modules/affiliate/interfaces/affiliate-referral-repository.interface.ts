import {IBaseRepository} from 'src/core/repository/interface';
import { AffiliateReferral } from '../entities/affiliate-referral.entity';
export const AffiliateRepositoryInterface = 'IAffiliateRepository';

export interface IAffiliateReferralRepository extends IBaseRepository<AffiliateReferral>  {}
