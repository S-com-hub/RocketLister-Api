
import { InventoryItem } from "src/modules/inventory-item/entities/inventory-item.entity";
import {  Entity,  JoinColumn,  OneToOne,  PrimaryColumn } from "typeorm";

@Entity({name:"flyer_box"})
export class Flyerbox  {

    @PrimaryColumn()
    inventory_item_id: number;
    
    @OneToOne(() => InventoryItem, (inventoryItem) => inventoryItem.flyerbox, {
        onDelete: "NO ACTION",
        onUpdate: "NO ACTION",
      })
    
    @JoinColumn({ name: "inventory_item_id", referencedColumnName: "id" })
    inventory_item: InventoryItem;

}