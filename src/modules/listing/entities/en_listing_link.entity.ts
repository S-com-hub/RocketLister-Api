import {
    Column,
    Entity,
    PrimaryGeneratedColumn
  } from "typeorm";
  @Entity({ name: "en_listing_link" })
  export class EnListingLink {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    listing_id: number;

    @Column()
    link_type: string;

    @Column()
    url:string

  
   
  }
