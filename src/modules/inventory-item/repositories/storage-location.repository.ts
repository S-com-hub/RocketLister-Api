import { Repository, EntityRepository } from "typeorm";
import { BaseRepository } from 'src/core/repository';
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { StorageLocation } from "../entities/storage_location.entity";
import { IStorageLocationRepository } from "../interface/storage-location-repository.interface";

@Injectable()
export class StorageLocationRepository extends BaseRepository<StorageLocation> implements IStorageLocationRepository {

  constructor(@InjectRepository(StorageLocation) private readonly storageLocationRepository: Repository<StorageLocation>) {
    super(storageLocationRepository);
  }


  async getInvenotryItemSign(market_id,userId) {
    const query =await this.storageLocationRepository.createQueryBuilder('s')
    .leftJoin('s.inventory_item_location', 'inventory_item_location','inventory_item_location.end_ts IS NULL')
    .leftJoin('inventory_item_location.inventoryItem', 'inventoryItem')
    .leftJoin('inventoryItem.inventory_item_has_photo', ' inventory_item_has_photo')
    .leftJoin('inventoryItem.sign', 'sign')
    .leftJoin('sign.sign_type', 'sign_type')
    .select([
      'inventoryItem.id AS inventory_item_id ',
      ])
    .where('s.market_id = :marketId', { marketId: market_id })
    .andWhere('inventoryItem.is_deleted =0')
    .andWhere('inventoryItem.is_disabled =0')
    .andWhere('sign_type.customer_id  IN(:...customer_id)', { customer_id: userId })
    .andWhere('sign_type.is_deleted = 0')
    .groupBy('sign_type.id')
    .getRawMany();
     return query;
  }
}