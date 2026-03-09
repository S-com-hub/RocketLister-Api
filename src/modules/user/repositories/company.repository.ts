import { Repository, EntityRepository } from "typeorm";
import { BaseRepository } from 'src/core/repository';
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Brokerage } from "../entities/brokerage.entity";
import { IBrokerageRepository } from "../interfaces/brokerage/brokerage-repository.interface";
import { Company } from "../entities/company.entity";
import { ICompanyRepository } from "../interfaces/company/company.interface";

@Injectable()
export class CompanyRepository extends BaseRepository<Company> implements ICompanyRepository {

  constructor(@InjectRepository(Company) private readonly companyRepository: Repository<Company>) {
    super(companyRepository);
  }


}