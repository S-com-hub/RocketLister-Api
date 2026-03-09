import {
    Column,
    Entity,
    PrimaryGeneratedColumn
  } from "typeorm";

  @Entity({ name: "listing_status_history" })
  export class ListingHistoryStatus {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    listing_id: number;

    @Column()
    status_ts: number;

    @Column()
    admin_id: number;

    @Column()
    status:string
   
  }
