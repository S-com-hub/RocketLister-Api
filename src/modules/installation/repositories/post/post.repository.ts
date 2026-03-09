import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { BaseRepository } from "src/core/repository";
import { Not, Repository } from "typeorm";
import { Post } from "../../entities/post.entity";
import { IPostsRepository } from "../../interfaces/post/post-repository.interface";
import { ListingHasInventoryItem } from "src/modules/listing/entities/listing-has-inventory-items.entity";


@Injectable()
export class PostsRepository
  extends BaseRepository<Post>
  implements IPostsRepository {

    constructor(@InjectRepository(Post) private readonly postRepository: Repository<Post>) {
      super(postRepository);
    }

    async getStockInventoryOnPost( type:number, color:string): Promise<any> {

      let selectQuery = ["post.inventory_item_id AS inventory_item_id"];
  
      const queryFlyerbox= this.postRepository
        .createQueryBuilder("post")
        .select(selectQuery)
        .leftJoin("post.inventory_item", "inventory_item")
        .leftJoin(
          "inventory_item.inventory_item_location",
          "inventory_item_location",
          "inventory_item_location.end_ts IS NULL"
        )
        .leftJoin("inventory_item.rack_inventory", "rack_inventory")
        .where("inventory_item.owner_id IS NULL")
        .andWhere("post.color = :color", { color })
        .andWhere("post.post_type_id = :type", { type })
        .andWhere("inventory_item.is_deleted = :isDeleted", { isDeleted: 0 })
        .andWhere("inventory_item.is_disabled = :isDisabled", { isDisabled: 0 })
        .andWhere("inventory_item_location.storage_location_id IS NOT NULL")
        .andWhere(
          (qb) =>
            `(inventory_item.barcode_number IS NOT NULL OR rack_inventory.identifier IS NOT NULL)`
        )
        .andWhere((qb) => {
          const subQuery = qb
            .subQuery()
            .select()
            .from(ListingHasInventoryItem, "listing_has_inventory_item")
            .where(
              "listing_has_inventory_item.inventory_item_id = inventory_item.id"
            )
            .andWhere("listing_has_inventory_item.end_ts IS NULL")
            .getQuery();
          return `NOT EXISTS ${subQuery}`;
        });
  
      let data = await queryFlyerbox.getRawMany();
  
      return data;
    }

  }
