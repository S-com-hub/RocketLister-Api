import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { BaseRepository } from "src/core/repository";
import { Not, Repository } from "typeorm";
import { EnListingLink } from "../entities/en_listing_link.entity";

@Injectable()
export class EnListingLinkRepository
  extends BaseRepository<EnListingLink>
{
    constructor(@InjectRepository(EnListingLink) private readonly enListingLinkRepository: Repository<EnListingLink>) {
      super(enListingLinkRepository);
    }
    
  }