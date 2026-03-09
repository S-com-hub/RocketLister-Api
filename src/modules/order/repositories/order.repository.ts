import { Repository, EntityRepository } from "typeorm";
import { BaseRepository } from 'src/core/repository';
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Order } from "../entities/order.entity";
import { OrderItem } from "../entities/order-item.entity";
import { IOrderRepository } from "../interface/order-repository.interface";

@Injectable()
export class OrdersRepository extends BaseRepository<Order> implements IOrderRepository {

  constructor(@InjectRepository(Order) private readonly orderRepository: Repository<Order>) {
    super(orderRepository);
  }

  async getByListingId(listingId:number):Promise<any>{

    const query = this.orderRepository
    .createQueryBuilder('o')  // 'o' stands for Order
    .leftJoinAndSelect('o.orderItems', 'oi')  // 'oi' stands for OrderItem
    .where('oi.listing_id = :listingId', { listingId })
    .getMany();
    return query;
  }


}