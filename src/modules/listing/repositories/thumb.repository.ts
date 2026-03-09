import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { BaseRepository } from "src/core/repository";
import { Not, Repository } from "typeorm";
import { Thumb } from "../entities/thumb.entity";

@Injectable()
export class ThumbRepository
  extends BaseRepository<Thumb>
{
    constructor(@InjectRepository(Thumb) private readonly thumbRepository: Repository<Thumb>) {
      super(thumbRepository);
    }
    
  }
