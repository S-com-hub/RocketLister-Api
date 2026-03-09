import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { BaseRepository } from "src/core/repository";
import { Not, Repository } from "typeorm";
import { ListingHistoryStatus } from "../entities/listing_status_history.entity";

@Injectable()
export class ListingHistoryStatusRepository
    extends BaseRepository<ListingHistoryStatus> {
    constructor(@InjectRepository(ListingHistoryStatus) private readonly listingHistoryStatusRepository: Repository<ListingHistoryStatus>) {
        super(listingHistoryStatusRepository);
    }

}
