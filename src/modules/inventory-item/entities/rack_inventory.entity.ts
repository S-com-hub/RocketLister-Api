
import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn, OneToMany  } from 'typeorm';
import { InventoryItemLocation } from './inventory-item-location.entity';
import { InventoryItem } from './inventory-item.entity';

@Entity({ name: "rack_inventory" })
export class RackInventory  {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    rack_details_id: number;

    @Column()
    position: number;

    @Column()
    inventory_item_id: number;

    @Column()
    identifier: number;

    @Column()
    removed_ts: number;

    @Column()
    is_removed: number;

    @ManyToOne(() => InventoryItem, (inventoryItem) => inventoryItem.rack_inventory, { onDelete: "NO ACTION" , onUpdate:"NO ACTION"})
    @JoinColumn({ name: "inventory_item_id", referencedColumnName: "id" })
    inventoryItem: InventoryItem;

}