import { InventoryItem } from "src/modules/inventory-item/entities/inventory-item.entity";
import { Entity, JoinColumn, OneToOne, PrimaryColumn } from "typeorm";

@Entity({name:"windchain"})
export class Windchain  {

    @PrimaryColumn()
    inventory_item_id: number;

    @OneToOne(() => InventoryItem, (inventoryItem) => inventoryItem.windchain, {
        onDelete: "NO ACTION",
        onUpdate: "NO ACTION",
      })
    
    @JoinColumn({ name: "inventory_item_id", referencedColumnName: "id" })
    inventory_item: InventoryItem;

}