import {
    Column,
    Entity,
    JoinColumn,
    ManyToOne,
    OneToMany,
    OneToOne,
    PrimaryColumn,
    PrimaryGeneratedColumn
  } from "typeorm";
import {ListingPhoto} from "./listing_photo.entity"
import { Thumb } from "./thumb.entity";

  @Entity({ name: "photo" })
  export class Photo {
   
   
    @PrimaryColumn()
    filename: string;

    @Column()
    original_filename: string;

    @Column()
    mime_type: string;
    
    @Column()
    file_size:number

    @Column()
    width:number

    @Column()
    height:number
    

    @Column()
    added_ts:number

    @Column()
    photo_class:string

    @Column()
    added_by_admin_id:string

 
    @OneToMany(() => ListingPhoto, listingPhoto => listingPhoto.photo)
    ListingPhoto: ListingPhoto[];

    @ManyToOne(() => Thumb, thumb => thumb.Photo)
    @JoinColumn({ name: 'filename',referencedColumnName:'photo_filename' })
     thumb: Thumb;
  }
