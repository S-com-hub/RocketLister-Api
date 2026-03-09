import {IBaseRepository} from 'src/core/repository/interface';
import { AffiliateTransaction } from '../entities/affiliate-transaction.entity';
export const AffiliateRepositoryInterface = 'IAffiliateRepository';

export interface IAffiliateTransactionRepository extends IBaseRepository<AffiliateTransaction>  {}
