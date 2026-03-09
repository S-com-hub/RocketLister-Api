import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { BaseRepository } from "src/core/repository";
import { Not, Repository } from "typeorm";
import { SignType } from "../../entities/sign-type.entity";
import { ISignTypesRepository } from "../../interfaces/sign/sign-type-repository.interface";
import { ListingHasInventoryItem } from "src/modules/listing/entities/listing-has-inventory-items.entity";
import { AssignExcludedStages } from "../../../inventory-item/enums/inventory-staging-statuses.enum";


@Injectable()
export class SignTypesRepository
  extends BaseRepository<SignType>
  implements ISignTypesRepository {
  constructor(
    @InjectRepository(SignType)
    private readonly signTypeRepository: Repository<SignType>
  ) {
    super(signTypeRepository);
  }


  async getStockInventoryOnSign(signId: number | number[]): Promise<any> {
    const selectQuery: string[] = Array.isArray(signId)
      ? [
        'sign_type.id AS sign_type_id',
        'sign_type.customer_id AS sign_type_customer_id',
        'sign_type.description AS sign_type_description',
        'sign_type.is_deleted AS sign_type_is_deleted',
      ]
      : ['sign_type'];

    let query = this.signTypeRepository
      .createQueryBuilder('sign_type')
      .select(selectQuery)
      .leftJoin('sign_type.signs', 'sign')
      .leftJoin('sign.inventory_item', 'inventory_item')
      .leftJoin('inventory_item.inventory_item_location', 'inventory_item_location', "inventory_item_location.end_ts IS NULL")
      .leftJoin('inventory_item.rack_inventory', 'rack_inventory')
      .leftJoin(
        qb => qb
          .select("iis.inventory_item_id", "inventory_item_id")
          .addSelect("iis.stage", "stage")
          .from("inventory_item_staging", "iis")
          .where("iis.id = (SELECT MAX(iis2.id) FROM inventory_item_staging iis2 WHERE iis2.inventory_item_id = iis.inventory_item_id)")
        , "latest_staging",
        "latest_staging.inventory_item_id = inventory_item.id"
      )
      .where((qb) => {
        if (Array.isArray(signId)) {
          qb.andWhere('sign_type.id IN (:...ids)', { ids: signId });
        } else {
          qb.andWhere('sign_type.id = :id', { id: signId });
        }
      })
      .andWhere('inventory_item.is_deleted = :isDeleted', { isDeleted: 0 })
      .andWhere('inventory_item.is_disabled = :isDisabled', { isDisabled: 0 })
      .andWhere('inventory_item_location.storage_location_id IS NOT NULL')
      .andWhere('inventory_item_location.storage_location_id not in (9,14,15,16)')
      .andWhere("(latest_staging.stage IS NULL OR latest_staging.stage NOT IN (:...excludedStages))", {
        excludedStages: AssignExcludedStages,
      })
      .andWhere(
        qb =>
          `(inventory_item.barcode_number IS NOT NULL OR rack_inventory.identifier IS NOT NULL)`
      )
      .andWhere(qb => {
        const subQuery = qb
          .subQuery()
          .select()
          .from(ListingHasInventoryItem, 'listing_has_inventory_item')
          .where('listing_has_inventory_item.inventory_item_id = inventory_item.id')
          .andWhere('listing_has_inventory_item.end_ts IS NULL')
          .getQuery();
        return `NOT EXISTS ${subQuery}`;
      })
    const data = await query.getRawMany();

    return data



  }
  /**
   *
   *
   * @param signTypeId {string} user email
   * @returns user exists or not
   */
  async isAlreadyExists(signTypeId: number): Promise<Boolean> {
    const result: number = await this.count({
      id: Not(signTypeId),
      deletedAt: null,
    });
    return result ? true : false;
  }
  async getSignType(filter, marketId) {
    const signList = await this.signTypeRepository
        .createQueryBuilder("signType")
        .leftJoinAndSelect("signType.signs", "signs")
        .leftJoinAndSelect("signs.inventory_item", "inventory_item")
        .leftJoinAndSelect("inventory_item.inventory_item_has_photo", "inventory_item_has_photo")
        .leftJoin("inventory_item.listing_has_inventory_item", "lhii", 'lhii.end_ts IS NULL')
        .leftJoin(
            "inventory_item.inventory_item_location",
            "inventory_item_location",
            "inventory_item_location.end_ts IS NULL and inventory_item_location.storage_location_id <> 9"
        )
        .leftJoin(
            "inventory_item_location.storageLocation",
            "storageLocation"
        )
        .leftJoin(
            qb => qb
                .select("iis.inventory_item_id", "inventory_item_id")
                .addSelect("iis.stage", "stage")
                .from("inventory_item_staging", "iis")
                .where("iis.id = (SELECT MAX(iis2.id) FROM inventory_item_staging iis2 WHERE iis2.inventory_item_id = iis.inventory_item_id)")
            , "latest_staging",
            "latest_staging.inventory_item_id = inventory_item.id"
        )
        .where("signType.is_deleted = :is_deleted", { is_deleted: filter.is_deleted })
        .andWhere("signType.customer_id IN(:...id)", { id: filter.customer_id })
        .andWhere("inventory_item.is_deleted = 0")
        .andWhere("inventory_item.is_disabled = 0")
        .andWhere('lhii.id IS NULL')
        .andWhere("storageLocation.market_id = :market", { market: marketId })
        .andWhere("(latest_staging.stage IS NULL OR latest_staging.stage NOT IN (:...excludedStages))", {
            excludedStages: AssignExcludedStages,
        })
        .getMany();

    return signList;
}


}
