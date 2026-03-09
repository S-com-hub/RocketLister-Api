import { Repository } from "typeorm";
import { BaseRepository } from 'src/core/repository';
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import {CustomerMarketingAlt} from "../entities/customer-marketing-alt.entity";

@Injectable()
export class CustomerMarketingAltRepository extends BaseRepository<CustomerMarketingAlt> {

  constructor(@InjectRepository(CustomerMarketingAlt) private readonly customerMarketingAltRepository: Repository<CustomerMarketingAlt>) {
    super(customerMarketingAltRepository);
  }
}