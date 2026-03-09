import {Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn} from "typeorm";
import { InventoryItem } from "./inventory-item.entity";
import { InventoryItemLocation } from "./inventory-item-location.entity";

@Entity({name: "inventory_item_staging"})
export class InventoryItemStaging {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    inventory_item_id: number;

    @Column()
    stage: string;

    @Column()
    is_deleted: boolean;

    @ManyToOne(() => InventoryItem, (inventoryItem) => inventoryItem.inventory_item_staging, { onDelete: "CASCADE" , onUpdate:"NO ACTION"})
    @JoinColumn({ name: "inventory_item_id", referencedColumnName: "id" })
    inventoryItem: InventoryItem;
}