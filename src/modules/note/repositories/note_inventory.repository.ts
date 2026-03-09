import {Injectable} from "@nestjs/common";
import {BaseRepository} from "../../../core/repository";
import {InjectRepository} from "@nestjs/typeorm";
import {Repository} from "typeorm";
import { NoteInventoryItem } from "../entities/note_inventory_item.entity";

@Injectable()
export class NoteInventoryItemRepository extends BaseRepository<NoteInventoryItem> {
    constructor(
        @InjectRepository(NoteInventoryItem)
        private readonly noteInventoryItemRepository: Repository<NoteInventoryItem>
    ) {
        super(noteInventoryItemRepository);
    }
}