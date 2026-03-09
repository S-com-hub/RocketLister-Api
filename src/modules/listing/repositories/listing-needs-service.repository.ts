import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { BaseRepository } from "src/core/repository";
import { Not, Repository } from "typeorm";
import { Listing } from "../entities/listing.entity";
import { IListingsRepository } from "../interfaces/listing/listing-repository.interface";
import { ListingNeedService } from "../entities/listing_needs_service.entity";

@Injectable()
export class ListingNeedServicesRepository extends BaseRepository<ListingNeedService> {
    constructor(@InjectRepository(ListingNeedService) private readonly listingNeedServiceRepository: Repository<ListingNeedService>) {
      super(listingNeedServiceRepository);
    }
  }
