import { Listing } from "../entities/listing.entity";
import { InventoryItem } from "../../inventory-item/entities/inventory-item.entity";
import { NoteService } from "../../note/services/note.service";
import { Inject } from "@nestjs/common";
import { ListingHasInventoryItemsRepository } from "../repositories/listing-has-inventory-items.repository";
import { IsNull, QueryRunner } from "typeorm";

export class ListingInventoryItemService {
  constructor(
    private readonly noteService: NoteService,
    @Inject(ListingHasInventoryItemsRepository)
    private readonly listingInventoryRepo: ListingHasInventoryItemsRepository,
  ) {
  }

  /**
   * @return Count of cleared listing assignments for inventory item
   * @param listing
   * @param inventoryItem
   * @param queryRunner
   */
  async unassignInventoryItemFromListing(listing: Listing, inventoryItem: InventoryItem, queryRunner?: QueryRunner) {
    const [itemAssignments, count] = await this.listingInventoryRepo.getAll({
      inventory_item_id: inventoryItem.id,
      end_ts: IsNull(),
    })

    for (const itemAssignment of itemAssignments) {
      await this.listingInventoryRepo.clearAssignment(itemAssignment, queryRunner.manager);
      //log in listing
      const listingLog = `${inventoryItem.type}(id: ${inventoryItem.id}) unassigned from listing`;
      await this.noteService.createTransactionalListingLog(queryRunner, listingLog, listing.id);
      //log in item
      const inventoryLog = `Unassigned from listing #${listing.id} (${listing.address})`
      await this.noteService.createInventoryLog(inventoryLog, null, inventoryItem.id, queryRunner);
    }

    return count;
  }
}