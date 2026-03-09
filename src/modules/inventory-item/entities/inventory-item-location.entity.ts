
import { Admin } from 'src/modules/user/entities/admin.entity';
import { Entity, Column, PrimaryGeneratedColumn, OneToMany, JoinColumn, ManyToOne  } from 'typeorm';
import { InventoryItem } from './inventory-item.entity';
import { Listing } from 'src/modules/listing/entities/listing.entity';
import { StorageLocation } from './storage_location.entity';
import { InventoryItemStaging } from './inventory-item-staging.entity';

@Entity({ name: "inventory_item_location" })
export class InventoryItemLocation {

    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    updated_by_admin_id: number;

    @Column()
    inventory_item_id: number;

    @Column()
    admin_id: number;

    @Column()
    listing_id: number;

    @Column()
    storage_location_id: number;

    @Column()
    lat: string;
    
    @Column()
    lng: number;

    @Column()
    start_ts: number;

    @Column()
    end_ts: number;

    @Column()
    removal_note: string;

    @Column()
    unloading_location_id: number;
    
    @ManyToOne(() => Admin, (admin) => admin.inventory_item_locations, { onDelete: "CASCADE" , onUpdate:"NO ACTION"})
    @JoinColumn({ name: "admin_id", referencedColumnName: "id" })
    admin: Admin; 

    @ManyToOne(() => InventoryItem, (inventoryItem) => inventoryItem.inventory_item_location, { onDelete: "CASCADE" , onUpdate:"NO ACTION"})
    @JoinColumn({ name: "inventory_item_id", referencedColumnName: "id" })
    inventoryItem: InventoryItem; 

    @ManyToOne(() => Listing, (listing) => listing.inventory_item_location, { onDelete: "CASCADE" , onUpdate:"NO ACTION"})
    @JoinColumn({ name: "listing_id", referencedColumnName: "id" })
    listing: Listing; 

    @ManyToOne(() => StorageLocation, (storageLocation) => storageLocation.inventory_item_location, { onDelete: "CASCADE" , onUpdate:"NO ACTION"})
    @JoinColumn({ name: "storage_location_id", referencedColumnName: "id" })
    storageLocation: StorageLocation; 

    @ManyToOne(() => StorageLocation, (storageLocation) => storageLocation.inventory_item_location_unloading, { onDelete: "CASCADE" , onUpdate:"NO ACTION"})
    @JoinColumn({ name: "unloading_location_id", referencedColumnName: "id" })
    storageLocationUnloading: StorageLocation; 

    @ManyToOne(() => Admin, (admin) => admin.inventory_item_location_updated, { onDelete: "CASCADE" , onUpdate:"NO ACTION"})
    @JoinColumn({ name: "updated_by_admin_id", referencedColumnName: "id" })
    adminUpdated: Admin;
}