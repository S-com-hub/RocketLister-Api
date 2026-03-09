

import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { BaseRepository } from "src/core/repository";
import { Not, Repository } from "typeorm";
import { Windchain } from "../entities/windchain.entity";
import { IPagination } from "src/core/pagination";
import { ListingHasInventoryItem } from "src/modules/listing/entities/listing-has-inventory-items.entity";

@Injectable()
export class WindchainsRepository
  extends BaseRepository<Windchain>
{
  constructor(
    @InjectRepository(Windchain) private readonly windchainRepository: Repository<Windchain>
  ) {
    super(windchainRepository);
  }
  async getStockInventoryOnWindchain(): Promise<any> {

    let selectQuery = ["windchain.inventory_item_id AS inventory_item_id"];

    const queryFlyerTube = this.windchainRepository
      .createQueryBuilder("windchain")
      .select(selectQuery)
      .leftJoin("windchain.inventory_item", "inventory_item")
      .leftJoin(
        "inventory_item.inventory_item_location",
        "inventory_item_location",
        "inventory_item_location.end_ts IS NULL"
      )
      .leftJoin("inventory_item.rack_inventory", "rack_inventory")
      .where("inventory_item.owner_id IS NULL")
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

    let data = await queryFlyerTube.getRawMany();

    return data;
  }

}