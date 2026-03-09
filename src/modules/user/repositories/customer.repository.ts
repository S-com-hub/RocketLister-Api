import { Repository, EntityRepository } from "typeorm";
import { Customer } from "../entities/customer.entity";
import { BaseRepository } from 'src/core/repository';
import { ICustomerRepository } from "../interfaces/customer/customer-repository.interface";
import { Inject, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { IPagination } from "src/core/pagination";
import { CustomerMetadata } from "../entities/customer_metadata.entity";
import { CustomerStatuses } from "../../../enums/customer-statuses";
import { NoteService } from "../../note/services/note.service";

@Injectable()
export class CustomersRepository extends BaseRepository<Customer> implements ICustomerRepository {

  constructor(
    @InjectRepository(Customer) private readonly customerRepository: Repository<Customer>,
    @Inject(NoteService) private readonly noteService: NoteService,
    ) {
    super(customerRepository);
  }

 
  async getCustomerList(pagination: IPagination, searchValue:string, brokerageId: number, market_id:number): Promise<any> {
    const limit =Number(pagination.limit);
    const offset=(Number(pagination.page)-1)*limit;

    let selectQuery=['customer','brokerages'];

    let commonQuery = this.customerRepository
          .createQueryBuilder('customer')
          .select(selectQuery)
          .leftJoin('customer.markets', 'markets')
          .leftJoin('customer.brokerages', 'brokerages')
          
          

      
    let filterValue :any ={}

    let filterQuery=""; //"customer.company_id = 2 ";



    let brokerageQuery="brokerages.id= :brokerageId";

    let searchQuery=" ( customer.username LIKE :searchValue OR customer.phone LIKE :searchValue OR customer.name LIKE :searchValue OR customer.email LIKE :searchValue) ";

    let marketQuery="markets.id= :market_id";


    if(brokerageId){
      if(filterQuery.length>0){
        filterQuery+=" AND "+brokerageQuery
      }else{
        filterQuery+=brokerageQuery
      }
      filterValue.brokerageId=brokerageId
    }

    if(searchValue){
      if(filterQuery.length>0){
        filterQuery+=" AND "+searchQuery
      }else{
        filterQuery+=searchQuery
      }
      
      filterValue.searchValue=`%${searchValue}%` 
    }

    if(market_id){
      if(filterQuery.length>0){
        filterQuery+=" AND "+marketQuery
      }else{
        filterQuery+=marketQuery
      }
      filterValue.market_id=market_id
    }


    
    

    const total = await commonQuery
    .where(filterQuery, filterValue)
    .getCount();

    const data = await commonQuery
    .where(filterQuery, filterValue)
    .skip(offset).take(limit)
    .getMany();

    return{data,total};
  }

  async getChildAccountsForCustomer(customerId: number): Promise <Customer[]> {
    let query = this.customerRepository.createQueryBuilder('c')
        .andWhere("trans_coord = :customerId", {'customerId': customerId});

    return query.getMany();
  }

  async handleAccountStatusAtCheckout(customer: Customer): Promise<any> {
    const originalStatus = customer.account_status;
    let newStatus:string;
    switch (customer.account_status) {
      case CustomerStatuses.Lost:
        newStatus = CustomerStatuses.Active;
        customer.account_status = CustomerStatuses.Active;
        //switch to active
        break;
      case CustomerStatuses.Potential:
        //switch to Winback
        newStatus = CustomerStatuses.WinBack;
        customer.account_status = CustomerStatuses.WinBack;
        break;
    }

    if (newStatus) {
      await this.customerRepository.save(customer);
      let log = `Customer status updated: ${originalStatus} to ${newStatus}`;
      await this.noteService.createCustomerLog(log, customer.id, null);
    }
  }
}