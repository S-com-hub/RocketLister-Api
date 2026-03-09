import { BaseEntity } from "src/core/repository";
import { Column, Entity, JoinColumn, ManyToOne, OneToOne, PrimaryColumn, PrimaryGeneratedColumn } from "typeorm";
import { SignType } from "./sign-type.entity";
import { InventoryItem } from "src/modules/inventory-item/entities/inventory-item.entity";

@Entity({name:"sign"})
export class Sign {
     // ref
     @PrimaryColumn()
     sign_type_id: string;
 
     // ref
     @Column()
     inventory_item_id: string;

     @ManyToOne(() => SignType, (signType) => signType.signs, { onDelete: "NO ACTION" , onUpdate:"NO ACTION"})
     @JoinColumn({ name: "sign_type_id", referencedColumnName: "id" })
     sign_type: SignType;
 
     @OneToOne(() => InventoryItem, (inventoryItem) => inventoryItem.sign, { onDelete: "NO ACTION" , onUpdate:"NO ACTION"})
     @JoinColumn({ name: "inventory_item_id", referencedColumnName: "id" })
     inventory_item: InventoryItem; 
 
}
