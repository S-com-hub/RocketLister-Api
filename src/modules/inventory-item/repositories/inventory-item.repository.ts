import { Repository, EntityRepository } from "typeorm";
import { BaseRepository } from 'src/core/repository';
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { InventoryItem } from "../entities/inventory-item.entity";
import { IInventoryItemRepository } from "../interface/inventory-item-repository.interface";

@Injectable()
export class InventoryItemsRepository extends BaseRepository<InventoryItem> implements IInventoryItemRepository {
  constructor(@InjectRepository(InventoryItem) private readonly inventoryItemRepository: Repository<InventoryItem>) {
    super(inventoryItemRepository);
  }

  async getAvailableCompanyItemByType(type: string, quantity: number, preferredStorageLocationId: number, postType: string = null) {
    const query = this.inventoryItemRepository.createQueryBuilder('ii')
      .leftJoin("ii.listing_has_inventory_item", "lhii", 'lhii.end_ts IS NULL')
      .leftJoin("ii.inventory_item_location", "iil", 'iil.end_ts IS NULL')
      .andWhere('ii.owner_id IS NULL')
      .andWhere('ii.is_deleted = 0')
      .andWhere('ii.is_disabled = 0')
      .andWhere('ii.type = :itemType', { itemType: type })
      .andWhere('lhii.id IS NULL') //not assigned to another listing
      .andWhere('iil.storage_location_id IS NOT NULL') //item is at warehouse location
      .andWhere('iil.storage_location_id = :locationId', { locationId: preferredStorageLocationId })
      .limit(quantity);

    if (postType) {
      query.leftJoinAndSelect('ii.post', 'post')
        .leftJoin('post.post_type', 'post_type')
        .andWhere('post_type.description = :postType', { postType: postType })
    }

    return await query.getMany();
  }



  async getCustomerInventory(id: number) {
    const query = await this.inventoryItemRepository
      .createQueryBuilder('inventoryItem')
      .leftJoin('inventoryItem.listing_has_inventory_item', 'listing_has_inventory_item', 'listing_has_inventory_item.end_ts IS NULL')
      .leftJoin('inventoryItem.rider', 'rider')
      .leftJoin('rider.rider_type', 'rider_type')
      .leftJoin("rider_type.inventory_item_type_has_photo", 'rider_inventory_item_type_has_photo', 'rider_inventory_item_type_has_photo.item_type = "rider" ')
      .leftJoin('inventoryItem.post', 'post')
      .leftJoin('post.post_type', 'post_type')
      .leftJoin("post_type.inventory_item_type_has_photo", 'post_inventory_item_type_has_photo')
      .leftJoin('inventoryItem.sign', 'sign')
      .leftJoin('sign.sign_type', 'sign_type')
      .leftJoin("sign_type.inventory_item_type_has_photo", 'sign_inventory_item_type_has_photo', 'sign_inventory_item_type_has_photo.item_type = "sign"')
      .leftJoin('inventoryItem.lockbox', 'loc')
      .leftJoin('inventoryItem.windchain', 'windchain')
      .leftJoin('inventoryItem.flyertube', 'flyertube')
      .leftJoin('inventoryItem.flyerbox', 'flyerbox')
      .leftJoin('inventoryItem.inventory_item_location', 'inventory_item_location', 'inventory_item_location.end_ts IS NULL')
      .leftJoin('inventory_item_location.storageLocation', 'storageLocation')
      .leftJoin('inventory_item_location.listing', 'l')
      .leftJoin('listing_has_inventory_item.listing', 'assigned_listing')
      .leftJoin('inventoryItem.appointment_service', 'aptService',
        'aptService.id = (select max(id) from appointment_service s2 where s2.inventory_item_id = inventoryItem.id)')
      .leftJoin(
        'aptService.appointmentServiceStatuses',
        'aptServiceStatus',
        'aptServiceStatus.end_datetime IS NULL'
      )
      .leftJoin('aptService.appointment', 'appointment')
      // Subquery for getting the last staging record
      .leftJoin(
        qb => qb
          .select("iis.inventory_item_id", "inventory_item_id")
          .addSelect("iis.stage", "stage")
          .from("inventory_item_staging", "iis")
          .where("iis.id = (SELECT MAX(iis2.id) FROM inventory_item_staging iis2 WHERE iis2.inventory_item_id = iis.inventory_item_id)")
        , "latest_staging",
        "latest_staging.inventory_item_id = inventoryItem.id"
      )
      .select([
        'l.address AS listing_address, l.city AS listing_city, l.id AS listing_id, l.lat AS listing_lat, l.lng AS listing_lng, l.customer_id AS customer_id, l.state AS listing_state, l.zip_code AS listing_zip_code',
        'loc.cbs_code AS lockbox_cbs_code, loc.serial_number AS lockbox_serial_number, loc.shackle_code AS lockbox_shackle_code, loc.type AS lockbox_type',
        'rider_type.id AS rider_type_id, rider_type.description AS rider_type_description',
        'sign_type.id AS sign_type_id, sign_type.description AS sign_type_description',
        'post_type.id AS post_type_id, post_type.description AS post_type_description',
        'rider_inventory_item_type_has_photo.filename AS rider_filename',
        'post_inventory_item_type_has_photo.filename AS post_filename',
        'sign_inventory_item_type_has_photo.filename AS sign_filename',
        'inventoryItem.id AS id, inventoryItem.type AS type, inventoryItem.filed_as AS filed_as, inventoryItem.barcode_number AS barcode_number, inventoryItem.is_disabled AS is_disabled, inventoryItem.is_deleted AS is_deleted',
        'storageLocation.id AS storageLocation_id, storageLocation.lat AS storageLocation_lat', 'storageLocation.lng AS storageLocation_lng', 'storageLocation.name AS storageLocation_name',
        'windchain.inventory_item_id AS windchain_inventory_item_id',
        'flyertube.inventory_item_id AS flyertube_inventory_item_id',
        'flyerbox.inventory_item_id AS flyerbox_inventory_item_id',
        'assigned_listing.id assigned_listing_id, assigned_listing.address assigned_listing_address, assigned_listing.status assigned_listing_status',
        'latest_staging.stage AS latest_stage ,latest_staging.inventory_item_id AS staging_inventory_item_id',
        'inventory_item_location.start_ts AS removed_date',
        'appointment.id AS appointment_id, appointment.scheduled_date AS appointmentScheduledDate',
        'aptServiceStatus.id AS appointment_service_status_id, aptServiceStatus.status AS appointment_service_status_status',
        'inventoryItem.pending_recycle AS pending_recycle , inventoryItem.pending_retrieval AS pending_retrieval',
      ])
      .where('inventoryItem.owner_id = :id', { id })
      .andWhere('inventoryItem.is_deleted = 0')
      // .andWhere('(latest_staging.stage IS NULL OR latest_staging.stage NOT IN (:...excludedStages))', {
      //   excludedStages: ["recycled", "pending_recycle"],
      // })
      .getRawMany();

    return query;
  }



}