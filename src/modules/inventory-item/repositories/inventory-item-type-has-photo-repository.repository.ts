import { Repository, EntityRepository } from "typeorm";
import { BaseRepository } from 'src/core/repository';
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { InventoryItemTypeHasPhoto } from "../entities/inventory-item-type-has-photo.entity";
import { IInventoryItemTypeHasPhotoRepository } from "../interface/inventory-item-type-has-photo-repository.interface";

@Injectable()
export class InventoryItemTypeHasPhotosRepository extends BaseRepository<InventoryItemTypeHasPhoto> implements IInventoryItemTypeHasPhotoRepository {

  constructor(@InjectRepository(InventoryItemTypeHasPhoto) private readonly inventoryItemTypeHasPhoto: Repository<InventoryItemTypeHasPhoto>) {
    super(inventoryItemTypeHasPhoto);
  }


}