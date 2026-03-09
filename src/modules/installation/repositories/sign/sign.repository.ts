import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { BaseRepository } from "src/core/repository";
import { Not, Repository } from "typeorm";
import { Sign } from "../../entities/sign.entity";
import { ISignsRepository } from "../../interfaces/sign/sign-repository.interface";
import { AssignExcludedStages } from "../../../inventory-item/enums/inventory-staging-statuses.enum";

@Injectable()
export class SignsRepository
  extends BaseRepository<Sign>
  implements ISignsRepository {
  constructor(
    @InjectRepository(Sign) private readonly signRepository: Repository<Sign>
  ) {
    super(signRepository);
  }

  /**
   *
   *
   * @param signId {string} user email
   * @returns user exists or not
   */
  async isAlreadyExists(signId: number): Promise<Boolean> {
    const result: number = await this.count({
      id: Not(signId),
      deletedAt: null,
    });
    return result ? true : false;
  }

  async getAvailableSignByType(type: number, quantity: number, market_id: number) {

    const query = this.signRepository.createQueryBuilder('sign')
      .leftJoin("sign.inventory_item", 'ii')
      .leftJoin("sign.sign_type", "st")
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
      .andWhere('ii.is_deleted = 0')
      .andWhere('ii.is_disabled = 0')
      .andWhere('st.id = :signTypeId')
      .andWhere('lhii.id IS NULL') //not assigned to another listing
      .andWhere('iil.storage_location_id IS NOT NULL') //item is at warehouse location
      .andWhere("(ii.barcode_number is not null OR ri.identifier is not null)") //item is labeled
      .andWhere("storageLocation.market_id=:market")
      .andWhere("(latest_staging.stage IS NULL OR latest_staging.stage NOT IN (:...excludedStages))", {
        excludedStages: AssignExcludedStages
      })
      .andWhere("storageLocation.id NOT IN (:...excludedStorageLocations)", {excludedStorageLocations: [9,14,15,16]})
      .setParameters({ signTypeId: type, market: market_id })
      .orderBy('ii.install_count', 'ASC')
      .addOrderBy('ii.id', 'DESC')
      .limit(quantity);

    return await query.getRawMany();
  }
}
