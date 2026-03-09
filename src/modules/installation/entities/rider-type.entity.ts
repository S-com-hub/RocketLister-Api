import { BaseEntity } from "src/core/repository";
import { Customer } from "src/modules/user/entities/customer.entity";
import { Column, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn } from "typeorm";
import { Rider } from "./rider.entity";
import {InventoryItemTypeHasPhoto} from "../../inventory-item/entities/inventory-item-type-has-photo.entity"
@Entity({name:"rider_type"})
export class RiderType {
    @PrimaryGeneratedColumn()
    id: number;

    // ref
    @Column()
    customer_id: string;

    @Column()
    description: string;

    @Column()
    is_deleted:number;

    stock:number;

    @OneToMany(() => Rider, (rider) => rider.rider_type, { onDelete: "NO ACTION" , onUpdate:"NO ACTION"})
    riders: Rider[];


    @ManyToOne(() => InventoryItemTypeHasPhoto, (InventoryItemTypeHasPhoto) => InventoryItemTypeHasPhoto.post_type, { onDelete: "NO ACTION" , onUpdate:"NO ACTION"})
    @JoinColumn({ name: "id", referencedColumnName: "item_type_id" })
    inventory_item_type_has_photo: InventoryItemTypeHasPhoto; 

    @ManyToOne(() => Customer, (customer) => customer.rider_type, { onDelete: "NO ACTION" , onUpdate:"NO ACTION"})
    @JoinColumn({ name: "customer_id", referencedColumnName: "id" })
    customer: Customer; 

    image: string;
}
