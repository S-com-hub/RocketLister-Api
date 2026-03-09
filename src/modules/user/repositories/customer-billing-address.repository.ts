import { Repository, EntityRepository } from "typeorm";
import { BaseRepository } from 'src/core/repository';
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Brokerage } from "../entities/brokerage.entity";
import { IBrokerageRepository } from "../interfaces/brokerage/brokerage-repository.interface";
import { Company } from "../entities/company.entity";
import { ICompanyRepository } from "../interfaces/company/company.interface";
import { CustomerBillingAddress } from "../entities/customer-billing-address.entity";
import { ICustomerBillingAddressRepository } from "../interfaces/customer/customer-billing-address-repository.interface";

@Injectable()
export class CustomerBillingAddressesRepository extends BaseRepository<CustomerBillingAddress> implements ICustomerBillingAddressRepository {

  constructor(@InjectRepository(CustomerBillingAddress) private readonly customerBillingAddress: Repository<CustomerBillingAddress>) {
    super(customerBillingAddress);
  }


}