import {Injectable} from "@nestjs/common";
import {BaseRepository} from "../../../core/repository";
import {ListingFile} from "../entities/listing-file.entity";
import {InjectRepository} from "@nestjs/typeorm";
import {Repository} from "typeorm";

@Injectable()
export class ListingFileRepository extends BaseRepository<ListingFile> {
    constructor(@InjectRepository(ListingFile) private readonly listingFileRepository: Repository<ListingFile>) {
        super(listingFileRepository);
    }
}