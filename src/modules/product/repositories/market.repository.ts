import { Repository } from "typeorm";
import { BaseRepository } from 'src/core/repository';
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Photo } from "../../user/entities/photo.entity";
import { IPhotoRepository } from "../../user/interfaces/customer/photo-repository.interface";
import { Market } from "../entities/markets.entity";
import { IMarketRepository } from "../interface/markets-repository.interface";

@Injectable()
export class MarketsRepository extends BaseRepository<Market> implements IMarketRepository {

  constructor(@InjectRepository(Market) 
    private readonly marketRepository: Repository<Market>) {
      super(marketRepository);
    }

}