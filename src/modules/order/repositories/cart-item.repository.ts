import { Repository, EntityRepository } from "typeorm";
import { BaseRepository } from 'src/core/repository';
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Order } from "../entities/order.entity";
import { IOrderRepository } from "../interface/order-repository.interface";
import { CartItem } from "../entities/cart.entity";
import { ICartItemRepository } from "../interface/cart-item.repository.interface";

@Injectable()
export class CartItemsRepository extends BaseRepository<CartItem> implements ICartItemRepository {

  constructor(@InjectRepository(CartItem) private readonly cartItemRepository: Repository<CartItem>) {
    super(cartItemRepository);
  }


}