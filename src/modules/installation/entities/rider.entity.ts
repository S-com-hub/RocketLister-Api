import { BaseEntity } from "src/core/repository";
import { Column, Entity, JoinColumn, ManyToOne, OneToOne, PrimaryColumn, PrimaryGeneratedColumn } from "typeorm";
import { RiderType } from "./rider-type.entity";
import { InventoryItem } from "src/modules/inventory-item/entities/inventory-item.entity";

@Entity({name:"rider"})
export class Rider  {
    // ref
    @PrimaryColumn()
    rider_type_id: string;

    // ref
    @Column()
    inventory_item_id: string;

    @ManyToOne(() => RiderType, (riderType) => riderType.riders, { onDelete: "NO ACTION" , onUpdate:"NO ACTION"})
    @JoinColumn({ name: "rider_type_id", referencedColumnName: "id" })
    rider_type: RiderType;

    @OneToOne(() => InventoryItem, (inventoryItem) => inventoryItem.rider, { onDelete: "NO ACTION" , onUpdate:"NO ACTION"})
    @JoinColumn({ name: "inventory_item_id", referencedColumnName: "id" })
    inventory_item: InventoryItem; 

}
