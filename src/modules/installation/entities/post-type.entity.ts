import { BaseEntity } from "src/core/repository";
import { Column, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn } from "typeorm";
import { Post } from "./post.entity";
import {InventoryItemTypeHasPhoto} from "../../inventory-item/entities/inventory-item-type-has-photo.entity"
@Entity({name:"post_type"})
export class PostType {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    description: string;

    @OneToMany(() => Post, (post) => post.post_type, { onDelete: "NO ACTION" , onUpdate:"NO ACTION"})
    posts: Post[];

    @ManyToOne(() => InventoryItemTypeHasPhoto, (InventoryItemTypeHasPhoto) => InventoryItemTypeHasPhoto.post_type, { onDelete: "NO ACTION" , onUpdate:"NO ACTION"})
    @JoinColumn({ name: "id", referencedColumnName: "item_type_id" })
    inventory_item_type_has_photo: InventoryItemTypeHasPhoto; 
}
