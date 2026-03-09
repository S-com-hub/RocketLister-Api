import { Repository, EntityRepository } from "typeorm";
import { BaseRepository } from 'src/core/repository';
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { InventoryItemTypeHasPhoto } from "../entities/inventory-item-type-has-photo.entity";
import { IInventoryItemTypeHasPhotoRepository } from "../interface/inventory-item-type-has-photo-repository.interface";
import { InventoryItemHasPhoto } from "../entities/inventory-item-has-photo.entity";
import { IInventoryItemHasPhotoRepository } from "../interface/inventory-item-has-photo-repository.interface";

@Injectable()
export class InventoryItemHasPhotosRepository extends BaseRepository<InventoryItemHasPhoto> implements IInventoryItemHasPhotoRepository {

  constructor(@InjectRepository(InventoryItemHasPhoto) private readonly inventoryItemTypeHasPhoto: Repository<InventoryItemHasPhoto>) {
    super(inventoryItemTypeHasPhoto);
  }


}