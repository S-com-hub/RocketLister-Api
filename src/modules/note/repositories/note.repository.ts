import {Injectable} from "@nestjs/common";
import {BaseRepository} from "../../../core/repository";
import {Note} from "../entities/note.entity";
import {InjectRepository} from "@nestjs/typeorm";
import {Repository} from "typeorm";

@Injectable()
export class NoteRepository extends BaseRepository<Note> {
    constructor(
        @InjectRepository(Note)
        private readonly noteRepository: Repository<Note>
    ) {
        super(noteRepository);
    }
}