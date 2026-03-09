import { Repository } from "typeorm";
import { BaseRepository } from 'src/core/repository';
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { CustomerHasPricingZipCode } from "../entities/pricing-zip-code-has-customer.entity";
import { ICustomerHasPricingZipCodeRepository } from "../interface/pricing-zipcode-has-customer-repository.interface";

@Injectable()
export class CustomerHasPricingZipCodesRepository extends BaseRepository<CustomerHasPricingZipCode> implements ICustomerHasPricingZipCodeRepository {

  constructor(@InjectRepository(CustomerHasPricingZipCode) 
    private readonly customerHasPricingZipCodeRepository: Repository<CustomerHasPricingZipCode>) {
      super(customerHasPricingZipCodeRepository);
    }

}