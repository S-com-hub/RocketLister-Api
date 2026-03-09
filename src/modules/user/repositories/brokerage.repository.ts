import { Repository, EntityRepository } from "typeorm";
import { BaseRepository } from 'src/core/repository';
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Brokerage } from "../entities/brokerage.entity";
import { IBrokerageRepository } from "../interfaces/brokerage/brokerage-repository.interface";
import { IPagination } from "src/core/pagination";

@Injectable()
export class BrokeragesRepository extends BaseRepository<Brokerage> implements IBrokerageRepository {

  constructor(@InjectRepository(Brokerage) private readonly brokeragesRepository: Repository<Brokerage>) {
    super(brokeragesRepository);
  }

  async getBrokerageList(pagination: IPagination,  search:string, market_id: number): Promise<any> {
    const limit =Number(pagination.limit);
    const offset=(Number(pagination.page)-1)*limit;

    let selectQuery=['brokerage'];

    let commonQuery = this.brokeragesRepository
          .createQueryBuilder('brokerage')
          .select(selectQuery)

      
    let filterValue :any ={}

    let filterQuery="brokerage.is_deleted = 0";



    let brokerageQuery="brokerage.market_id= :market_id";

    let searchQuery=" ( brokerage.name LIKE :search OR brokerage.phone like :search OR brokerage.state like :search OR brokerage.email LIKE :search) "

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