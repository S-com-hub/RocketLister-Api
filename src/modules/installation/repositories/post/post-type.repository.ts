import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { BaseRepository } from "src/core/repository";
import { Not, Repository } from "typeorm";
import { PostType } from "../../entities/post-type.entity";
import { IPostTypesRepository } from "../../interfaces/post/post-type-repository.interface";
import { ListingHasInventoryItem } from "src/modules/listing/entities/listing-has-inventory-items.entity";



@Injectable()
export class PostTypesRepository
  extends BaseRepository<PostType>
  implements IPostTypesRepository {

    constructor(@InjectRepository(PostType) private readonly postTypeRepository: Repository<PostType>) {
      super(postTypeRepository);
    }

      /**
   * 
   * 
   * @param postTypeId {string} user email
   * @returns user exists or not
   */
  async isAlreadyExists(postTypeId: number): Promise<Boolean> {
    const result: number = await this.count({  id: Not(postTypeId), deletedAt: null });
    return result ? true : false;
  }

  }
