
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { BaseRepository } from "src/core/repository";
import { Not, Repository } from "typeorm";
import { Flyerbox } from "../entities/flyer-box.entity";
import { IPagination } from "src/core/pagination";
import { ListingHasInventoryItem } from "src/modules/listing/entities/listing-has-inventory-items.entity";

@Injectable()
export class FlyerboxsRepository
  extends BaseRepository<Flyerbox>
{
  constructor(
    @InjectRepository(Flyerbox) private readonly flyerboxRepository: Repository<Flyerbox>
  ) {
    super(flyerboxRepository);
  }

  async getStockInventoryOnFlyerbox(): Promise<any> {

    let selectQuery = ["flyer_box.inventory_item_id AS inventory_item_id"];

    const queryFlyerbox= this.flyerboxRepository
      .createQueryBuilder("flyer_box")
      .select(selectQuery)
      .leftJoin("flyer_box.inventory_item", "inventory_item")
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

    let data = await queryFlyerbox.getRawMany();

    return data;
  }
}