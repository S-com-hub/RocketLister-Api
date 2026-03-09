import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { BaseRepository } from "src/core/repository";
import { Not, Repository } from "typeorm";
import { Lockbox } from "../../entities/lockbox.entity";
import { ILockboxsRepository } from "../../interfaces/lockbox/lockbox-repository.interface";
import { ListingHasInventoryItem } from "src/modules/listing/entities/listing-has-inventory-items.entity";
import { IPagination } from "src/core/pagination";
import { AssignExcludedStages } from "../../../inventory-item/enums/inventory-staging-statuses.enum";

@Injectable()
export class LockboxesRepository
  extends BaseRepository<Lockbox>
  implements ILockboxsRepository {
  constructor(
    @InjectRepository(Lockbox)
    private readonly lockboxRepository: Repository<Lockbox>
  ) {
    super(lockboxRepository);
  }

  /**
   *
   *
   * @param lockboxId {string} user email
   * @returns user exists or not
   */
  async isAlreadyExists(lockboxId: number): Promise<Boolean> {
    const result: number = await this.count({
      id: Not(lockboxId),
      deletedAt: null,
    });
    return result ? true : false;
  }
  async getStockInventoryOnLockbox(
    userId: number | number[],
    marketId: number,
    pagination: IPagination
  ): Promise<any> {
    const limit = Number(pagination.limit);
    const offset = (Number(pagination.page) - 1) * limit;

    let selectQuery = [
      "lockbox.inventory_item_id AS inventory_item_id",
      "lockbox.type AS type",
      "inventory_item.owner_id AS customer_id",
      "COUNT(*) AS stock",
    ];

    const queryLockBox = this.lockboxRepository
      .createQueryBuilder("lockbox")
      .select(selectQuery)
      .leftJoin("lockbox.inventory_item", "inventory_item")
      .leftJoin("inventory_item.listing_has_inventory_item", "lhii", "lhii.end_ts IS NULL")
      .leftJoin(
        "inventory_item.inventory_item_location",
        "inventory_item_location",
        "inventory_item_location.end_ts IS NULL  and inventory_item_location.storage_location_id <> 9"
      )
      .leftJoin("inventory_item_location.storageLocation", "storageLocation")
      .leftJoin("inventory_item.rack_inventory", "rack_inventory")

      // 🔹 Fix: Use a subquery to join only the latest staging record per inventory_item_id
      .leftJoin(
        qb => qb
          .select("iis.inventory_item_id", "inventory_item_id")
          .addSelect("iis.stage", "stage")
          .from("inventory_item_staging", "iis")
          .where("iis.id = (SELECT MAX(iis2.id) FROM inventory_item_staging iis2 WHERE iis2.inventory_item_id = iis.inventory_item_id)")
        , "latest_staging",
        "latest_staging.inventory_item_id = inventory_item.id"
      )
      .andWhere("inventory_item.is_deleted = :isDeleted", { isDeleted: 0 })
      .andWhere("inventory_item.is_disabled = :isDisabled", { isDisabled: 0 })
      .andWhere("inventory_item_location.storage_location_id IS NOT NULL")
      .andWhere("storageLocation.market_id = :market", { market: marketId })
      .andWhere("lhii.id IS NULL")
      .andWhere(
        `(inventory_item.barcode_number IS NOT NULL OR rack_inventory.identifier IS NOT NULL)`
      )
      // 🔹 Fix: Filter out inventory items where the latest staging is "recycled" or "pending_recycle"
      .andWhere("(latest_staging.stage IS NULL OR latest_staging.stage NOT IN (:...excludedStages))", {
        excludedStages: AssignExcludedStages,
      })
    

    if (Array.isArray(userId)) {
      queryLockBox.andWhere("inventory_item.owner_id IN (:...userIds)", {
        userIds: userId,
      });
    } else {
      queryLockBox.andWhere("inventory_item.owner_id = :userId", { userId });
    }

    const data = await queryLockBox
      .skip(offset)
      .take(limit)
      .groupBy("lockbox.type, inventory_item.owner_id")
      .getRawMany();

   
    return data;
  }
  // .andWhere((qb) => {
      //   const subQuery = qb
      //     .subQuery()
      //     .select()
      //     .from(ListingHasInventoryItem, "listing_has_inventory_item")
      //     .where(
      //       "listing_has_inventory_item.inventory_item_id = inventory_item.id"
      //     )
      //     .andWhere("listing_has_inventory_item.end_ts IS NULL")
      //     .getQuery();
      //   return `NOT EXISTS ${subQuery}`;
      // });

  async getStockInventoryOnLockboxByType(type: string): Promise<any> {

    let selectQuery = [
      "lockbox.inventory_item_id AS inventory_item_id",
      "lockbox.serial_number AS serial_number",
      "lockbox.shackle_code AS shackle_code",
      "lockbox.cbs_code AS cbs_code",
      "lockbox.type AS type"];

    const queryLockBox = this.lockboxRepository
      .createQueryBuilder("lockbox")
      .select(selectQuery)
      .leftJoin("lockbox.inventory_item", "inventory_item")
      .leftJoin(
        "inventory_item.inventory_item_location",
        "inventory_item_location",
        "inventory_item_location.end_ts IS NULL"
      )
      .leftJoin("inventory_item.rack_inventory", "rack_inventory")
      .where("lockbox.type = :type", { type })
      .andWhere("inventory_item.owner_id IS NULL")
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

    let data = await queryLockBox
      .getRawMany();

    return data;
  }

  async getAvailableLockboxByType(type: string, customerId: number, quantity: number, market_id: number) {

    const query = this.lockboxRepository.createQueryBuilder('lockbox')
      .leftJoin("lockbox.inventory_item", 'ii')
      .leftJoin("ii.listing_has_inventory_item", "lhii", 'lhii.end_ts IS NULL')
      .leftJoin("ii.inventory_item_location", "iil", 'iil.end_ts IS NULL')
      .leftJoin("ii.rack_inventory", 'ri')
      .leftJoin(
        "iil.storageLocation",
        "storageLocation",
      )
      .leftJoin(
        qb => qb
          .select("iis.inventory_item_id", "inventory_item_id")
          .addSelect("iis.stage", "stage")
          .from("inventory_item_staging", "iis")
          .where("iis.id = (SELECT MAX(iis2.id) FROM inventory_item_staging iis2 WHERE iis2.inventory_item_id = iis.inventory_item_id)")
        , "latest_staging",
        "latest_staging.inventory_item_id = ii.id"
      )
      .andWhere('ii.owner_id = :customerId')
      .andWhere('ii.is_deleted = 0')
      .andWhere('ii.is_disabled = 0')
      .andWhere('lockbox.type = :lbType')
      .andWhere('lhii.id IS NULL') //not assigned to another listing
      .andWhere('iil.storage_location_id IS NOT NULL') //item is at warehouse location
      .andWhere("(ii.barcode_number is not null OR ri.identifier is not null)") //item is labeled
      .andWhere("storageLocation.market_id=:market")
      .andWhere("(latest_staging.stage IS NULL OR latest_staging.stage NOT IN (:...excludedStages))", {
        excludedStages: AssignExcludedStages
      })
      .andWhere("storageLocation.id NOT IN (:...excludedStorageLocations)", {excludedStorageLocations: [9,14,15,16]})
      .setParameters({ customerId: customerId, lbType: type, market: market_id })
      .orderBy('ii.install_count', 'ASC')
      .addOrderBy('ii.id', 'DESC')
      .limit(quantity);

    return await query.getRawMany();
  }
}
