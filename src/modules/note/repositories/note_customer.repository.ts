import {Injectable} from "@nestjs/common";
import {BaseRepository} from "../../../core/repository";
import {NoteCustomer} from "../entities/note_customer.entity";
import {InjectRepository} from "@nestjs/typeorm";
import {Repository} from "typeorm";

@Injectable()
export class NoteCustomerRepository extends BaseRepository<NoteCustomer> {
    constructor(
        @InjectRepository(NoteCustomer)
        private readonly noteCustomerRepository: Repository<NoteCustomer>
    ) {
        super(noteCustomerRepository);
    }
}