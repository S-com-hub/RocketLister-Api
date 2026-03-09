import { BaseEntity } from "src/core/repository";
import { Customer } from "src/modules/user/entities/customer.entity";
import { Column, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn } from "typeorm";
import { Sign } from "./sign.entity";
import {InventoryItemTypeHasPhoto} from "../../inventory-item/entities/inventory-item-type-has-photo.entity"
@Entity({name:"sign_type"})
export class SignType   {
    @PrimaryGeneratedColumn()
    id: number;

    // ref
    @Column()
    customer_id: string;

    @Column()
    description: string;

    @Column()
    is_deleted:number

    stock:number

    @OneToMany(() => Sign, (sign) => sign.sign_type, { onDelete: "NO ACTION" , onUpdate:"NO ACTION"})
    signs: Sign[];

    @ManyToOne(() => Customer, (customer) => customer.sign_type, { onDelete: "NO ACTION" , onUpdate:"NO ACTION"})
    @JoinColumn({ name: "customer_id", referencedColumnName: "id" })
    customer: Customer;


    @ManyToOne(() => InventoryItemTypeHasPhoto, (InventoryItemTypeHasPhoto) => InventoryItemTypeHasPhoto.post_type, { onDelete: "NO ACTION" , onUpdate:"NO ACTION"})
    @JoinColumn({ name: "id", referencedColumnName: "item_type_id" })
    inventory_item_type_has_photo: InventoryItemTypeHasPhoto;

    image: string;
}
