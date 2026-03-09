import {Injectable} from "@nestjs/common";
import {BaseRepository} from "../../../core/repository";
import {InjectRepository} from "@nestjs/typeorm";
import {Repository} from "typeorm";
import {ListingFlyer} from "../entities/listing-flyer.entity";

@Injectable()
export class ListingFlyerRepository extends BaseRepository<ListingFlyer> {
  constructor(@InjectRepository(ListingFlyer) private readonly listingFlyerRepository: Repository<ListingFlyer>) {
    super(listingFlyerRepository);
  }
}