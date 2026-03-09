import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { BaseRepository } from "src/core/repository";
import { Not, Repository } from "typeorm";
import { MediaUrl } from "../entities/media_url.entity";

@Injectable()
export class MediaUrlRepository
  extends BaseRepository<MediaUrl>
{
    constructor(@InjectRepository(MediaUrl) private readonly mediaUrlRepository: Repository<MediaUrl>) {
      super(mediaUrlRepository);
    }
    
  }
