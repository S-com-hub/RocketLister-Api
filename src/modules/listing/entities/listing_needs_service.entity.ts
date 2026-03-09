import {
    Column,
    Entity,
    JoinColumn,
    ManyToOne,
    OneToOne,
    PrimaryGeneratedColumn
  } from "typeorm";
  
  import { InventoryItem } from "src/modules/inventory-item/entities/inventory-item.entity";
import { Listing } from "./listing.entity";
import { Product } from "src/modules/product/entities/product.entity";
  
  @Entity({ name: "listing_needs_service" })
  export class ListingNeedService {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    listing_id: number;
  
    @Column({nullable:true})
   service_type: string|null;
  
    @Column()
    added_by_admin_id: number;

    @Column()
    added_ts: number;

    @Column()
    removed_ts: number;

    @Column()
    removed_by_admin_id: number;
    
    @Column()
    fulfilled_ts: number;

    @Column()
    fulfilled_by_admin_id: number;

    @Column()
    fulfilled_by_service_id: number;

    @Column()
    is_hidden: number;


   @Column({nullable:true})
   product_id: number|null

    @ManyToOne(() => Listing, (listing) => listing.listingNeedService, { onDelete: "NO ACTION" , onUpdate:"NO ACTION"})
    @JoinColumn({ name: "listing_id", referencedColumnName: "id" })
    listing: Listing; 
    

    @OneToOne(() => Product, (product) => product.listingNeedService)
    @JoinColumn({ name: "product_id", referencedColumnName: "id" })
    product: Product; 
    
  }