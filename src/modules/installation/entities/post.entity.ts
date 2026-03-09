import { BaseEntity } from "src/core/repository";
import { Column, Entity, JoinColumn, ManyToOne, OneToOne, PrimaryColumn  } from "typeorm"
import { PostType } from "./post-type.entity";
import { InventoryItem } from "src/modules/inventory-item/entities/inventory-item.entity";

@Entity({name:"post"})
export class Post  {

    @PrimaryColumn()
    inventory_item_id: number;

    // ref
    @Column()
    post_type_id: number;
   
    @Column()
    color: string;

    @ManyToOne(() => PostType, (postType) => postType.posts, { onDelete: "NO ACTION" , onUpdate:"NO ACTION"})
    @JoinColumn({ name: "post_type_id", referencedColumnName: "id" })
    post_type: PostType; 

    @OneToOne(() => InventoryItem, (inventoryItem) => inventoryItem.post, { onDelete: "NO ACTION" , onUpdate:"NO ACTION"})
    @JoinColumn({ name: "inventory_item_id", referencedColumnName: "id" })
    inventory_item: InventoryItem; 

}
