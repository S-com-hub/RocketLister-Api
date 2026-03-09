import {Injectable} from "@nestjs/common";
import {BaseRepository} from "../../../core/repository";
import {InjectRepository} from "@nestjs/typeorm";
import {Repository} from "typeorm";
import { NoteMarketingLead } from "../entities/note_marketing_lead.entity";

@Injectable()
export class NoteMarketingLeadRepository extends BaseRepository<NoteMarketingLead> {
    constructor(
        @InjectRepository(NoteMarketingLead)
        private readonly noteMarketingLead: Repository<NoteMarketingLead>
    ) {
        super(noteMarketingLead);
    }
}