import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { BaseRepository } from "src/core/repository";
import { Not, Repository } from "typeorm";
import { RiderType } from "../../entities/rider-type.entity";
import { IRiderTypesRepository } from "../../interfaces/rider/rider-type-repository.interface";
import { ListingHasInventoryItem } from "src/modules/listing/entities/listing-has-inventory-items.entity";
import { AssignExcludedStages } from "../../../inventory-item/enums/inventory-staging-statuses.enum";

@Injectable()
export class RiderTypesRepository
    extends BaseRepository<RiderType>
    implements IRiderTypesRepository {
    constructor(
        @InjectRepository(RiderType)
        private readonly riderTypeRepository: Repository<RiderType>
    ) {
        super(riderTypeRepository);
    }

    /**
     *
     *
     * @param riderTypeId {string} user email
     * @returns user exists or not
     */
    async isAlreadyExists(riderTypeId: number): Promise<Boolean> {
        const result: number = await this.count({
            id: Not(riderTypeId),
            deletedAt: null,
        });
        return result ? true : false;
    }

    async getStockInventoryOnRider(riderId?: number | number[]): Promise<any> {
        let selectQuery: string[] = Array.isArray(riderId)
            ? [
                'rider_type.id AS rider_type_id',
                'rider_type.customer_id AS rider_type_customer_id',
                'rider_type.description AS rider_type_description',
                'rider_type.is_deleted AS rider_type_is_deleted',
            ]
            : ['rider_type']
        ;

        let commonQuery = this.riderTypeRepository
            .createQueryBuilder('rider_type')
            .select(selectQuery)
            .leftJoin('rider_type.riders', 'rider')
            .leftJoin('rider.inventory_item', 'inventory_item')
            .leftJoin(
                'inventory_item.inventory_item_location',
                'inventory_item_location',
                'inventory_item_location.end_ts IS NULL'
            )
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
        ;

        if (Array.isArray(riderId)) {
            if (riderId.length > 0) {
                commonQuery = commonQuery.where('rider_type.id IN (:...ids)', { ids: riderId });
            } else {
                commonQuery = commonQuery.where('inventory_item.is_deleted = :isDeleted', { isDeleted: 0 });
            }
        } else if (typeof riderId === 'number') {
            commonQuery = commonQuery.where('rider_type.id = :id', { id: riderId });
        } else {
            commonQuery = commonQuery.where('inventory_item.is_deleted = :isDeleted', { isDeleted: 0 });
        }
        commonQuery
            .andWhere('inventory_item.is_deleted = :isDeleted', { isDeleted: 0 })
            .andWhere('inventory_item.is_disabled = :isDisabled', { isDisabled: 0 })
            .andWhere('inventory_item_location.storage_location_id IS NOT NULL')
            .andWhere('inventory_item_location.storage_location_id not in (9,14,15,16)')
            .andWhere("(latest_staging.stage IS NULL OR latest_staging.stage NOT IN (:...excludedStages))", {
              excludedStages: AssignExcludedStages,
            })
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
            .andWhere(
                qb =>
                    `(inventory_item.barcode_number IS NOT NULL OR rack_inventory.identifier IS NOT NULL)`
            )
        const data = await commonQuery.getRawMany();
        return data;
    }
    async getStockInventoryOnRentalRider(riderId?: number | number[], marketId?: number): Promise<any> {
        const selectQuery: string[] = Array.isArray(riderId)
            ? [
                'rider_type.id AS rider_type_id',
                'rider_type.customer_id AS rider_type_customer_id',
                'rider_type.description AS rider_type_description',
                'rider_type.is_deleted AS rider_type_is_deleted',
                'storage_location'
            ]
            : ['rider_type', 'storage_location'];
    
        let commonQuery = this.riderTypeRepository
            .createQueryBuilder('rider_type')
            .select(selectQuery)
            .leftJoin('rider_type.riders', 'rider')
            .leftJoin('rider.inventory_item', 'inventory_item')
            .leftJoin('inventory_item.inventory_item_location', 'inventory_item_location', "inventory_item_location.end_ts IS NULL")
            .leftJoin('inventory_item.rack_inventory', 'rack_inventory')
            .leftJoin('inventory_item_location.storageLocation', 'storage_location')
            // Optimized: Join latest inventory_item_staging entry
            .leftJoin(
                qb => qb
                    .select("iis.inventory_item_id", "inventory_item_id")
                    .addSelect("iis.stage", "stage")
                    .from("inventory_item_staging", "iis")
                    .where("iis.id = (SELECT MAX(iis2.id) FROM inventory_item_staging iis2 WHERE iis2.inventory_item_id = iis.inventory_item_id)")
                , "latest_staging",
                "latest_staging.inventory_item_id = inventory_item.id"
            );
    
        if (Array.isArray(riderId)) {
            commonQuery = commonQuery.where('rider_type.id IN(:...ids)', { ids: riderId });
        } else if (typeof riderId === 'number') {
            commonQuery = commonQuery.where('rider_type.id = :id', { id: riderId });
        } else {
            commonQuery = commonQuery.where('inventory_item.is_deleted = :isDeleted', { isDeleted: 0 });
        }
    
        if (marketId) {
            commonQuery = commonQuery.andWhere('storage_location.market_id = :marketId', { marketId });
        }
    
        return await commonQuery
            .andWhere('inventory_item.is_deleted = :isDeleted', { isDeleted: 0 })
            .andWhere('inventory_item.is_disabled = :isDisabled', { isDisabled: 0 })
            .andWhere('inventory_item_location.storage_location_id IS NOT NULL')
            // Ensure we only filter based on the latest staging record
            .andWhere("(latest_staging.stage IS NULL OR latest_staging.stage NOT IN (:...excludedStages))", {
                excludedStages: AssignExcludedStages,
            })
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
            .getRawMany();
    }
    

    async getRiderType(filter, marketId) {
        const riderList = await this.riderTypeRepository
            .createQueryBuilder("riderType")
            .leftJoinAndSelect("riderType.riders", "riders")
            .leftJoinAndSelect("riders.inventory_item", "inventory_item")
            .leftJoinAndSelect("inventory_item.inventory_item_has_photo", "inventory_item_has_photo")
            .leftJoin("inventory_item.listing_has_inventory_item", "lhii", 'lhii.end_ts IS NULL')
            .leftJoin(
                qb => qb
                    .select("iis.inventory_item_id", "inventory_item_id")
                    .addSelect("iis.stage", "stage")
                    .from("inventory_item_staging", "iis")
                    .where("iis.id = (SELECT MAX(iis2.id) FROM inventory_item_staging iis2 WHERE iis2.inventory_item_id = iis.inventory_item_id)")
                , "latest_staging",
                "latest_staging.inventory_item_id = inventory_item.id"
            )
            .leftJoin(
                "inventory_item.inventory_item_location",
                "inventory_item_location",
                "inventory_item_location.end_ts IS NULL and inventory_item_location.storage_location_id <> 9"
            )
            .leftJoin(
                "inventory_item_location.storageLocation",
                "storageLocation"
            )
            .where("riderType.is_deleted = :is_deleted", { is_deleted: filter.is_deleted })
            .andWhere("riderType.customer_id IN(:...id)", { id: filter.customer_id })
            .andWhere('lhii.id IS NULL')
            .andWhere("inventory_item.is_deleted = 0")
            .andWhere("inventory_item.is_disabled = 0")
            .andWhere("storageLocation.market_id = :market", { market: marketId })
            .andWhere("(latest_staging.stage IS NULL OR latest_staging.stage NOT IN (:...excludedStages))", {
                excludedStages: AssignExcludedStages,
            })
            .getMany();
    
        return riderList;
    }
    
    
}
  