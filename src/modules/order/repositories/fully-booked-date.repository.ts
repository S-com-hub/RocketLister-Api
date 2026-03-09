import {Injectable} from "@nestjs/common";
import {BaseRepository} from "../../../core/repository";
import {FullyBookedDate} from "../entities/fully-booked-date.entity";
import {InjectRepository} from "@nestjs/typeorm";
import {Repository} from "typeorm";

@Injectable()
export class FullyBookedDateRepository extends BaseRepository<FullyBookedDate> {
  constructor(@InjectRepository(FullyBookedDate) private readonly bookedDateRepo: Repository<FullyBookedDate>) {
    super(bookedDateRepo);
  }
}