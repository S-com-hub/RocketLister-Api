import { Repository, EntityRepository } from "typeorm";
import { MarketingLeads } from "../entities/marketing-lead.entity";
import { BaseRepository } from 'src/core/repository';
import { IMarketingLeadsRepository } from "../interfaces/customer/marketing-lead.interface";
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";

@Injectable()
export class MarketingLeadRepository extends BaseRepository<MarketingLeads> implements IMarketingLeadsRepository {

  constructor(@InjectRepository(MarketingLeads) private readonly marketingLeadRepository: Repository<MarketingLeads>) {
    super(marketingLeadRepository);
  }

 
}