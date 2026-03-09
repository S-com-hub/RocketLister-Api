import {
    Column,
    Entity,
    JoinColumn,
    ManyToOne,
    OneToMany,
    OneToOne,
    PrimaryGeneratedColumn
  } from "typeorm";
  import { Listing } from "./listing.entity";
  import {Photo} from "./photo.entity"
  @Entity({ name: "listing_photo" })
  export class ListingPhoto {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    listing_id: number;

    @Column()
    filename: string;

    @Column()
    display_order:string

    

    @ManyToOne(() => Listing, (listing) => listing.ListingPhoto, { onDelete: "CASCADE" , onUpdate:"NO ACTION"})
    @JoinColumn({ name: "listing_id", referencedColumnName: "id" })
    listing: Listing; 

     @ManyToOne(() => Photo, photo => photo.ListingPhoto)
    @JoinColumn({ name: 'filename' })
     photo: Photo;
  
   
  }
