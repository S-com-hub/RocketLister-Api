
import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn, OneToOne  } from 'typeorm';
import { InventoryItem } from './inventory-item.entity';

@Entity({ name: "inventory_item_has_photo" })
export class InventoryItemHasPhoto  {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    filename: number;

    @Column()
    inventory_item_id: number;

    @OneToOne(() => InventoryItem, (inventoryItem) => inventoryItem.inventory_item_has_photo, { onDelete: "NO ACTION" , onUpdate:"NO ACTION"})
    @JoinColumn({ name: "inventory_item_id", referencedColumnName: "id" })
    inventory_item: InventoryItem; 

}