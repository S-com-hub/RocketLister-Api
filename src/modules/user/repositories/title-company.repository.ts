import { Repository } from "typeorm";
import { BaseRepository } from 'src/core/repository';
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Photo } from "../entities/photo.entity";
import { IPhotoRepository } from "./../interfaces/customer/photo-repository.interface";
import { TitleCompanyHasCustomer } from "../entities/title-company-has-customer.entity";
import { ITitleCompanyHasCustomerRepository } from "../interfaces/title-company-has-customer-repository.interface";
import { TitleCompany } from "../entities/title-company.entity";
import { ITitleCompanyRepository } from "../interfaces/title-company-repository.interface";
import { IPagination } from "src/core/pagination";

@Injectable()
export class TitleCompanysRepository extends BaseRepository<TitleCompany> implements ITitleCompanyRepository {

  constructor(@InjectRepository(TitleCompany) 
    private readonly titleCompanyRepository: Repository<TitleCompany>) {
      super(titleCompanyRepository);
    }

    async getTitleCompanyList(pagination: IPagination,  search:string, market_id: number): Promise<any> {
      const limit =Number(pagination.limit);
      const offset=(Number(pagination.page)-1)*limit;
  
      let selectQuery=['title_company'];
  
      let commonQuery = this.titleCompanyRepository
            .createQueryBuilder('title_company')
            .select(selectQuery)
  
        
      let filterValue :any ={}
  
      let filterQuery="title_company.is_deleted = 0";
  
  
  
      let brokerageQuery="title_company.market_id= :market_id";
  
      let searchQuery=" ( title_company.name LIKE :search OR title_company.phone like :search OR title_company.state like :search OR title_company.email LIKE :search) "
  
      if(market_id){
        if(filterQuery.length>0){
          filterQuery+=" AND "+brokerageQuery
        }else{
          filterQuery+=brokerageQuery
        }
        filterValue.market_id=market_id
      }
  
      if(search){
        if(filterQuery.length>0){
          filterQuery+=" AND "+searchQuery
        }else{
          filterQuery+=searchQuery
        }
        
        filterValue.search=`%${search}%` 
      }
  
      const total = await commonQuery
      .where(filterQuery, filterValue)
      .getCount();
  
      const data = await commonQuery
      .where(filterQuery, filterValue)
      .skip(offset).take(limit)
      .getMany();
  
      return{data,total}
  
    }

}