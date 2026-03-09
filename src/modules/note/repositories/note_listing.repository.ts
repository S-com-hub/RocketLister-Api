import {Injectable} from "@nestjs/common";
import {BaseRepository} from "../../../core/repository";
import {NoteListing} from "../entities/note_listing.entity";
import {InjectRepository} from "@nestjs/typeorm";
import {Repository} from "typeorm";

@Injectable()
export class NoteListingRepository extends BaseRepository<NoteListing> {
    constructor(
        @InjectRepository(NoteListing)
        private readonly noteListingRepository: Repository<NoteListing>
    ) {
        super(noteListingRepository);
    }
}