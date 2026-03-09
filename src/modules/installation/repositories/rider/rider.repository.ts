import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { BaseRepository } from "src/core/repository";
import { Not, Repository } from "typeorm";
import { Rider } from "../../entities/rider.entity";
import { IRidersRepository } from "../../interfaces/rider/rider-repository.interface";
import { AssignExcludedStages } from "../../../inventory-item/enums/inventory-staging-statuses.enum";

@Injectable()
export class RidersRepository extends BaseRepository<Rider> implements IRidersRepository {

  constructor(@InjectRepository(Rider) private readonly riderRepository: Repository<Rider>) {
    super(riderRepository);
  }

  /**
* 
* 
* @param riderId {string} user email
* @returns user exists or not
*/
  async isAlreadyExists(riderId: number): Promise<Boolean> {
    const result: number = await this.count({ id: Not(riderId), deletedAt: null });
    return result ? true : false;
  }

  async getAvailableRiderByType(
    typeId: number, 
    customerId: number, 
    quantity: number, 
    market_id?: number
  ) {
    const query = this.riderRepository.createQueryBuilder('rider')
      .leftJoin("rider.inventory_item", 'ii')
      .leftJoin("rider.rider_type", "rt")
      .leftJoin("ii.listing_has_inventory_item", "lhii", 'lhii.end_ts IS NULL')
      .leftJoin("ii.inventory_item_location", "iil", 'iil.end_ts IS NULL')
      .leftJoin("ii.rack_inventory", 'ri')
      .leftJoin("iil.storageLocation", "storageLocation")
      .leftJoin(
        qb => qb
          .select("iis.inventory_item_id", "inventory_item_id")
          .addSelect("iis.stage", "stage")
          .from("inventory_item_staging", "iis")
          .where("iis.id = (SELECT MAX(iis2.id) FROM inventory_item_staging iis2 WHERE iis2.inventory_item_id = iis.inventory_item_id)")
        , "latest_staging",
        "latest_staging.inventory_item_id = ii.id"
      )
      .where('ii.is_deleted = 0')
      .andWhere('ii.is_disabled = 0')
      .andWhere('rt.id = :riderTypeId', { riderTypeId: typeId })
      .andWhere('lhii.id IS NULL') // Not assigned to another listing
      .andWhere('iil.storage_location_id IS NOT NULL') // Item is at warehouse location
      .andWhere('storageLocation.market_id = :market', { market: market_id })
      .andWhere("(latest_staging.stage IS NULL OR latest_staging.stage NOT IN (:...excludedStages))", {
        excludedStages: AssignExcludedStages
      })
      .andWhere("storageLocation.id NOT IN (:...excludedStorageLocations)", {excludedStorageLocations: [9,14,15,16]})
      .orderBy('ii.install_count', 'ASC')
      .addOrderBy('ii.id', 'DESC')
      .limit(quantity);

    if (customerId === null) {
      query.andWhere('ii.owner_id IS NULL'); // Company items, rental riders
    } else if (customerId === 0) {
      query.andWhere("(ii.barcode_number IS NOT NULL OR ri.identifier IS NOT NULL)"); // Item is labeled
    } else {
      query.andWhere('ii.owner_id = :customerId', { customerId })
        .andWhere("(ii.barcode_number IS NOT NULL OR ri.identifier IS NOT NULL)"); // Item is labeled
    }


    return await query.getRawMany();
  }
  

}
