import { Repository } from "typeorm";
import { BaseRepository } from 'src/core/repository';
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { BrokerageHasPricingZipCode } from "../entities/pricing-zipcode-has-brokerage.entity";
import { IBrokerageHasPricingZipCodeRepository } from "../interface/pricing-zipcode-has-brokerage-repository.interface";

@Injectable()
export class BrokerageHasPricingZipCodesRepository extends BaseRepository<BrokerageHasPricingZipCode> implements IBrokerageHasPricingZipCodeRepository {

  constructor(@InjectRepository(BrokerageHasPricingZipCode) 
    private readonly brokerageHasPricingZipCodeRepository: Repository<BrokerageHasPricingZipCode>) {
      super(brokerageHasPricingZipCodeRepository);
    }

}