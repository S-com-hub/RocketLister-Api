import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { BaseRepository } from "src/core/repository";
import { Not, Repository } from "typeorm";
import { Advertisement } from "../entities/advertisement.entity";
import { IAdvertisementsRepository } from "../interfaces/advertisement/advertisement-repository.interface";

@Injectable()
export class AdvertisementsRepository
  extends BaseRepository<Advertisement>
  implements IAdvertisementsRepository {

    constructor(@InjectRepository(Advertisement) private readonly advertisementRepository: Repository<Advertisement>) {
      super(advertisementRepository);
    }

      /**
   * Returns advertisement by id
   * 
   * @param advertisementId {string} user email
   * @returns user exists or not
   */
  async isAlreadyExists(advertisementId: number): Promise<Boolean> {
    const result: number = await this.count({  id: Not(advertisementId), deletedAt: null });
    return result ? true : false;
  }

  }
