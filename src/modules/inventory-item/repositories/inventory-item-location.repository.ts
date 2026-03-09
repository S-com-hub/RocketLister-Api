import { Repository, EntityRepository } from "typeorm";
import { BaseRepository } from 'src/core/repository';
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { InventoryItemLocation } from "../entities/inventory-item-location.entity";
import { IInventoryItemLocationRepository } from "../interface/inventory-item-location.repository.interface";

@Injectable()
export class InventoryItemLocationsRepository extends BaseRepository<InventoryItemLocation> implements IInventoryItemLocationRepository {

  constructor(@InjectRepository(InventoryItemLocation) private readonly inventoryItemLocationRepository: Repository<InventoryItemLocation>) {
    super(inventoryItemLocationRepository);
  }


}