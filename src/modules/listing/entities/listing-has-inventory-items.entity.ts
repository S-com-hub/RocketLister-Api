import {
    Column,
    Entity,
    JoinColumn,
    ManyToOne,
    PrimaryGeneratedColumn
  } from "typeorm";
  
  import { InventoryItem } from "src/modules/inventory-item/entities/inventory-item.entity";
import { Listing } from "./listing.entity";
  
  @Entity({ name: "listing_has_inventory_item" })
  export class ListingHasInventoryItem {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    inventory_item_id: number;

    @Column()
    listing_id: number;
  
    @Column()
    start_ts: number;
  
    @Column({nullable: true})
    end_ts: number | null;
  
    @ManyToOne(() => InventoryItem, (inventoryItem) => inventoryItem.listing_has_inventory_item, { onDelete: "NO ACTION" , onUpdate:"NO ACTION"})
    @JoinColumn({ name: "inventory_item_id", referencedColumnName: "id" })
    inventoryItem: InventoryItem; 

     @ManyToOne(() => Listing, (listing) => listing.listing_has_inventory_item, { onDelete: "NO ACTION" , onUpdate:"NO ACTION"})
    @JoinColumn({ name: "listing_id", referencedColumnName: "id" })
    listing: Listing;
    
  }