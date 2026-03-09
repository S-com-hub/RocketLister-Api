import { Repository } from "typeorm";
import { BaseRepository } from 'src/core/repository';
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { TitleCompanyHasCustomer } from "../entities/title-company-has-customer.entity";
import { ITitleCompanyHasCustomerRepository } from "../interfaces/title-company-has-customer-repository.interface";

@Injectable()
export class TitleCompanyHasCustomersRepository extends BaseRepository<TitleCompanyHasCustomer> implements ITitleCompanyHasCustomerRepository {

  constructor(@InjectRepository(TitleCompanyHasCustomer) 
    private readonly titleCompanyHasCustomerRepository: Repository<TitleCompanyHasCustomer>) {
      super(titleCompanyHasCustomerRepository);
    }

}