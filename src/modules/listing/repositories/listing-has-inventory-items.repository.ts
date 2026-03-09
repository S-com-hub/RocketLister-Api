import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { BaseRepository } from "src/core/repository";
import { EntityManager, Not, Repository } from "typeorm";
import { Listing } from "../entities/listing.entity";
import { IListingsRepository } from "../interfaces/listing/listing-repository.interface";
import { ListingHasInventoryItem } from "../entities/listing-has-inventory-items.entity";

@Injectable()
export class ListingHasInventoryItemsRepository
  extends BaseRepository<ListingHasInventoryItem> {

    constructor(@InjectRepository(ListingHasInventoryItem) private readonly listingHasInventoryItemRepository: Repository<ListingHasInventoryItem>) {
      super(listingHasInventoryItemRepository);
    }

    private getRepo(manager?: EntityManager) {
      return manager ? manager.getRepository(ListingHasInventoryItem) : this.listingHasInventoryItemRepository;
    }

    async clearAssignment(itemAssignment: ListingHasInventoryItem, manager?: EntityManager) {
      return this.getRepo(manager).update({id: itemAssignment.id}, {end_ts: Math.floor(Date.now()/1000)});
    }
  }
