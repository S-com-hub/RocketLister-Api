
import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn, OneToOne, OneToMany  } from 'typeorm';
import { InventoryItem } from './inventory-item.entity';
import {PostType} from "../../installation/entities/post-type.entity"
import {RiderType} from "../../installation/entities/rider-type.entity"
import {SignType} from "../../installation/entities/sign-type.entity"
@Entity({ name: "inventory_item_type_has_photo" })

export class InventoryItemTypeHasPhoto  {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    filename: string;

    @Column()
    item_type: string;

    @Column()
    item_type_id: number;
    
    @OneToMany(() => PostType, (PostType) => PostType.inventory_item_type_has_photo, { onDelete: "NO ACTION" , onUpdate:"NO ACTION"})
    post_type: PostType[];

    @OneToMany(() => RiderType, (RiderType) => RiderType.inventory_item_type_has_photo, { onDelete: "NO ACTION" , onUpdate:"NO ACTION"})
    rider_type: PostType[];

    @OneToMany(() => SignType, (SignType) => SignType.inventory_item_type_has_photo, { onDelete: "NO ACTION" , onUpdate:"NO ACTION"})
    sign_type: PostType[];

}