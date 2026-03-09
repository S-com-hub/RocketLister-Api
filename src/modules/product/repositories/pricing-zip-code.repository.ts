import { Repository } from "typeorm";
import { BaseRepository } from 'src/core/repository';
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Photo } from "../../user/entities/photo.entity";
import { IPhotoRepository } from "../../user/interfaces/customer/photo-repository.interface";
import { Market } from "../entities/markets.entity";
import { IMarketRepository } from "../interface/markets-repository.interface";
import { PricingZipCode } from "../entities/pricing-zip-code.entity";
import { IPricingZipCodeRepository } from "../interface/pricing-zip-code-repository.interface";
import { IPagination } from "src/core/pagination";

@Injectable()
export class PricingZipCodesRepository extends BaseRepository<PricingZipCode> implements IPricingZipCodeRepository {

  constructor(@InjectRepository(PricingZipCode) 
    private readonly pricingZipCodeRepository: Repository<PricingZipCode>) {
      super(pricingZipCodeRepository);
    }


    async getPricingZipCodeList(marketId:number, brokerageId:number, customerId:number, searchText:string,pagination: IPagination): Promise<any> {
      const limit =Number(pagination.limit);
      const offset=(Number(pagination.page)-1)*limit;

      let selectQuery=['pricing_zip_code','markets'];

      if(brokerageId){
          
        selectQuery.push("pricing_zip_code_brokerage")
      }

      if(customerId){
          
        selectQuery.push("pricing_zip_code_customer")
      }

        let commonQuery = this.pricingZipCodeRepository
              .createQueryBuilder('pricing_zip_code')
              .select(selectQuery)
              .leftJoin('pricing_zip_code.markets', 'markets')

        let filterValue :any ={}

        let filterQuery="";

        const marketFilter =" pricing_zip_code.market_id = :marketId ";

        const brokerageFilter ="  ( pricing_zip_code_brokerage.brokerage_id=  :brokerageId OR pricing_zip_code_brokerage.brokerage_id IS NULL ) ";

        const customerFilter="( pricing_zip_code_customer.customer_id = :customerId OR  ( pricing_zip_code_customer.pricing_zipcode_id=pricing_zip_code.id OR pricing_zip_code_customer.pricing_zipcode_id IS NULL ))";

        const searchFilter=" ( pricing_zip_code.zip_code LIKE :searchText OR markets.name LIKE :searchText )";
    
        if(marketId){
          filterQuery+=marketFilter
          filterValue.marketId=marketId
        }

        if(searchText){
          if(filterQuery.length>0){
            filterQuery+=" AND "+searchFilter
          }else{
            filterQuery+=searchFilter
          }
          filterValue.searchText=`%${searchText}%` 
        }

        if(brokerageId){

          commonQuery= commonQuery.leftJoin('pricing_zip_code.pricing_zip_code_brokerage', 'pricing_zip_code_brokerage');

          if(filterQuery.length>0){
            filterQuery+=" AND "+brokerageFilter
          }else{
            filterQuery+=brokerageFilter
          }
          filterValue.brokerageId=brokerageId
        }

        

        if(customerId){

          commonQuery= commonQuery.leftJoin('pricing_zip_code.pricing_zip_code_customer', 'pricing_zip_code_customer');

          if(filterQuery.length>0){
            filterQuery+=" AND "+customerFilter
          }else{
            filterQuery+=customerFilter
          }
          filterValue.customerId=Number(customerId)
        }

        const total = await commonQuery
        .where(filterQuery, filterValue)
        .orderBy("pricing_zip_code.market_id")
        .getCount();
  
        const data = await commonQuery
        .where(filterQuery, filterValue)
        .orderBy("pricing_zip_code.market_id")
        .skip(offset).take(limit)
        .getMany();

        return{data,total}

    
      }

    async getZipCodeByAssigne(zipCodeId:number, customerId:number, brokerageId:number){
        let selectQuery=['pricing_zip_code', 'markets'];

        if(brokerageId){
          
          selectQuery.push("pricing_zip_code_brokerage")
        }
  
        if(customerId){
            
          selectQuery.push("pricing_zip_code_customer")
        }

        let commonQuery = this.pricingZipCodeRepository
              .createQueryBuilder('pricing_zip_code')
              .leftJoin('pricing_zip_code.markets', 'markets')
              .select(selectQuery)

        let filterValue :any ={}

        let filterQuery="pricing_zip_code.id= :zipCodeId";
        filterValue.zipCodeId=zipCodeId;

        const brokerageFilter ="pricing_zip_code_brokerage.brokerage_id=  :brokerageId ";

        const customerFilter="pricing_zip_code_customer.customer_id=  :customerId ";
    
        if(brokerageId){

          commonQuery= commonQuery.leftJoin('pricing_zip_code.pricing_zip_code_brokerage', 'pricing_zip_code_brokerage');
          filterQuery+=" AND "+brokerageFilter
          
          filterValue.brokerageId=brokerageId;
        }

        if(customerId){

          commonQuery= commonQuery.leftJoin('pricing_zip_code.pricing_zip_code_customer', 'pricing_zip_code_customer');

          filterQuery+=" AND "+customerFilter
          
          filterValue.customerId=customerId;
        }
      
        const data = await commonQuery
        .where(filterQuery, filterValue)
        .getOne();

        return data
      
      }

}