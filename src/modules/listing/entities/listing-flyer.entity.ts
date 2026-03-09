import {Column, Entity, JoinColumn, OneToOne, PrimaryGeneratedColumn} from "typeorm";
import {Listing} from "./listing.entity";

@Entity({name: 'listing_flyer'})
export class ListingFlyer {
  @PrimaryGeneratedColumn()
  id: number;

  @OneToOne(()=> Listing, (listing) => listing.id)
  @JoinColumn({name: "listing_id"})
  listing: Listing;

  @Column({nullable: false})
  listing_id: number;

  @Column()
  start_ts: number;

  @Column()
  end_ts: number;

  @Column()
  description: string;

  @Column()
  is_published: boolean;

  @Column()
  features: string;

  @Column()
  photos: string;

  @Column()
  primary_color: string;

  @Column()
  secondary_color: string;

  @Column()
  headline: string;

  @Column()
  price_display: string;

  @Column()
  price_text: string;

  @Column()
  website_qr: boolean;

  @Column()
  website_url: boolean;
}