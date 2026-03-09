import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { BaseRepository } from "src/core/repository";
import { Not, Repository } from "typeorm";
import { Announcement } from "../entities/announcements.entity";
import { IAnnouncementsRepository } from "../interfaces/announcement/announcements-repository.interface";

@Injectable()
export class AnnouncementsRepository
  extends BaseRepository<Announcement>
  implements IAnnouncementsRepository {

    constructor(@InjectRepository(Announcement) private readonly announcementsRepository: Repository<Announcement>) {
      super(announcementsRepository);
    }

  

  }
