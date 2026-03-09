import {IBaseRepository} from 'src/core/repository/interface';
import { MarketingLeads } from "../../entities/marketing-lead.entity";
export const MarketingLeadsRepositoryInterface = 'IMarketingLeadsRepository';

export interface IMarketingLeadsRepository extends IBaseRepository<MarketingLeads>  {

  
}
