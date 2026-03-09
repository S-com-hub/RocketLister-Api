import { InventoryItem } from "src/modules/inventory-item/entities/inventory-item.entity";
import { Entity, JoinColumn, OneToOne, PrimaryColumn } from "typeorm";

@Entity({name:"flyer_tube"})
export class Flyertube  {

    @PrimaryColumn()
    inventory_item_id: number;

    @OneToOne(() => InventoryItem, (inventoryItem) => inventoryItem.flyertube, {
        onDelete: "NO ACTION",
        onUpdate: "NO ACTION",
      })
    
    @JoinColumn({ name: "inventory_item_id", referencedColumnName: "id" })
    inventory_item: InventoryItem;

}