import { Repository, EntityRepository, Brackets } from "typeorm";
import { BaseRepository } from 'src/core/repository';
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { OrderItem } from "../entities/order-item.entity";
import { IOrderItemRepository } from "../interface/order-item-repository.interface";

@Injectable()
export class OrderItemsRepository extends BaseRepository<OrderItem> implements IOrderItemRepository {

  constructor(@InjectRepository(OrderItem) private readonly orderItemRepository: Repository<OrderItem>) {
    super(orderItemRepository);
  }

}