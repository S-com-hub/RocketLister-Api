
import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn, OneToMany  } from 'typeorm';
import { InventoryItemLocation } from './inventory-item-location.entity';
import { Market } from 'src/modules/product/entities/markets.entity';

@Entity({ name: "storage_location" })
export class StorageLocation  {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    name: number;

    @Column()
    location_text: string;

    @Column()
    is_deleted: string;

    @Column()
    lat: number;

    @Column()
    lng: number;

    @Column()
    is_removed: number;

    @Column()
    is_active: number;

    @Column()
    short: string;

    @Column()
    timezone: string;

    @Column()
    market_id: number;

    @OneToMany(() => InventoryItemLocation, (inventoryItemLocation) => inventoryItemLocation.storageLocation, { onDelete: "CASCADE" , onUpdate:"NO ACTION"})
    inventory_item_location: InventoryItemLocation

    @OneToMany(() => InventoryItemLocation, (inventoryItemLocation) => inventoryItemLocation.storageLocationUnloading, { onDelete: "CASCADE" , onUpdate:"NO ACTION"})
    inventory_item_location_unloading: InventoryItemLocation

    @OneToMany(() => Market, (market) => market.storage_location)
    markets: Market[];

}