import { InventoryItemLocation } from "src/modules/inventory-item/entities/inventory-item-location.entity";
import {Column, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn} from "typeorm";
import { ListingHasInventoryItem } from "./listing-has-inventory-items.entity";
import { ListingWorkflow } from "./listing-workflow.entity";
import { ListingNeedService } from "./listing_needs_service.entity";
import {ListingPhoto} from "./listing_photo.entity"
import { Customer } from "src/modules/user/entities/customer.entity";
import {Appointment} from "../../order/entities/appointment.entity";
import { Package } from "src/modules/package/entities/package.entity";
import { ServiceRegion } from "src/modules/order/entities/service-region.entity";
@Entity({ name: "listing" })
export class Listing  {
  @PrimaryGeneratedColumn({ unsigned: true })
  id: number;

  //customer id  ref from the customer 
  @ManyToOne(() => Customer, (customer) => customer.listings)
  @JoinColumn({name: "customer_id"})
  customer: Customer;

  @Column({ nullable: true, default: true })
  customer_id: number;

  @Column({ nullable: true, default: true })
  address: string;

  @Column({ nullable: true, default: true })
  unit_number: string;

  @Column({ nullable: true, default: true })
  city: string;

  @Column({ nullable: true, default: true })
  state: string;

  @Column({ nullable: true, default: true })
  zip_code: string;

  @Column({ nullable: true, default: true })
  lat: string;

  @Column({ nullable: true, default: true })
  lng: string;

  @Column({ nullable: true, default: true })
  square_footage: number;

  @Column({ nullable: true, default: true })
  list_price: number=0;

  // only three tenant, owner, vacant.
  @Column({ nullable: true, default: true })
  occupancy: string;

  @Column({ nullable: true, default: true })
  access_type: string;

  @Column({ nullable: true, default: true })
  access_info: string;

  @Column({ nullable: true, default: true })
  access_special: string = '';

  // on behalf 4 options Agent, assistant/tc, occupant, email only.
  @Column({ nullable: true, default: true })
  contact_selection: string;

  @Column({ nullable: true, default: true })
  contact_name: string = '';

  @Column({ nullable: true, default: true })
  contact_phone: string = '';

  @Column({ nullable: true, default: true })
  contact_email: string;
  
  @Column({ nullable: true, default: true })
  access_date: string;
  
  // anytime morning or afternoon
  @Column({ nullable: true, default: true })
  access_time: string;

  // date or time
  @Column({ nullable: true, default: true })
  access_time_date_more_important: string;

  @Column({ nullable: true, default: true })
  gate_code: string;

  @Column({ nullable: true, default: true })
  alarm_code: string;

  // same day or different date ( radio )
  @Column({ nullable: true, default: true })
  post_install_date: string;
  
  // new closed cancelled or processing
  @Column({ nullable: true, default: true })
  status: string;
  
  @Column({ nullable: true, default: true })
  is_flyer_enabled: boolean;

  @Column({ nullable: true, default: true })
  is_website_enabled: boolean;

  @Column({ default: false })
  first_order: number;

  // pets ( yes / no)
  @Column({ nullable: true, default: true })
  dog_exists: string;

  @Column({ nullable: true, default: true })
  service_region_id: number;

  //  8 options. Invoiced, needs billing, needs invoice, needs refund, none, paid, partial refund, refunded.
  @Column({ nullable: true, default: true })
  billing_status: string;
 
  @Column({ nullable: true, default: true })
  billing_status_ts: string;

  @Column({ nullable: true, default: true })
  package_id: number;

  @Column({ nullable: true, default: 0 })
  bed_number: string;

  @Column({ nullable: true, default: 0 })
  bath_number: string;

  //  id from the msl ref
  @Column({ nullable: true, default: 0 })
  mls_number: string;

  // occupant phone
  @Column({ nullable: true, default: true })
  client_email: string;

  // only internal
  @Column({ nullable: true, default: true })
  community_name: string;

  // only internal
  @Column({ nullable: true, default: true })
  amenities_access: string;

  // 4 options. House, horse property, Community/Condo/Apartment, Vacant Land/Lot.
  @Column({ nullable: true, default: true })
  property_type: string;
 
  // only if property_type = condo
  @Column({ nullable: true, default: '' })
  building_number: string;

  //  empty string, ‘child_order’, or ‘service_call’
  @Column({ nullable: true, default: true })
  order_class: string;
 
  // id of original listing
  @Column({ nullable: false, default: true })
  original_order: number = 0;

  // id of parent listing
  @Column({ nullable: true, default: true })
  parent_order: number = 0;

  // admin id
  @Column({ nullable: true, default: true })
  at_fault: string;

  // request high resolution imgs
  @Column({ nullable: true, default: true })
  is_hires: boolean;

  //  Coupon code used while placing order for this listing
  @Column({ nullable: true, default: true })
  coupon_code: string;

  @Column({ nullable: true, default: true })
  rider_text: string;

  //  who is the entry for
  @Column({ nullable: true, default: true })
  mls_enter: string;

  // for sale / rent
  @Column({ nullable: true, default: true })
  sale_type: string = '';
 
  // what data from customer_marketing_alt table to use when rendering marketing materials.
  @Column({ nullable: true, default: true })
  marketing_alt: string;

  @Column({ nullable: true, default: true })
  market_id: number;

  // track order
  @Column({ nullable: true, default: true })
  listing_ref: string;

  @Column({ nullable: true, default: true })
  manual_gps: number;

  //  whether to show as flagged listing
  @Column({ nullable: true, default: true })
  flag: boolean;

  @Column({ nullable: true, default: true })
  created_ts: number;

  @Column()
  orhw: number=0;

  @Column()
  plat_map: number=0;

  @Column()
  open_title: number=0;

  @Column()
  driggs_complete: number=0;

  @Column()
  matterport_url: string="";

  @Column()
  finance_marketing: number=0;

  @Column()
  marketing_emails: string="";

  @Column()
  mls_under_name: string="";

  @Column()
  mls_under_id: string="";

  @Column({ nullable: true, default: true })
  mls_other_agent_username: string;

  @Column({ nullable: true, default: true })
  mls_other_agent_password: string;

  @Column()
  rl_site_order_id: number=0;

  @Column()
  is_deleted: boolean;

  @Column({ nullable: true, default: null })
  source: string;

  @OneToMany(() => InventoryItemLocation, (inventoryItemLocation) => inventoryItemLocation.listing, { onDelete: "CASCADE" , onUpdate:"NO ACTION"})
   inventory_item_location: InventoryItemLocation[]

   @OneToMany(() => ListingHasInventoryItem, (inventoryItemLocation) => inventoryItemLocation.listing, { onDelete: "CASCADE" , onUpdate:"NO ACTION"})
   listing_has_inventory_item: ListingHasInventoryItem[]

   @OneToMany(() => ListingWorkflow, (listingWorkflow) => listingWorkflow.listing, { onDelete: "CASCADE" , onUpdate:"NO ACTION"})
   listingWorkflows: ListingWorkflow[]

   @OneToMany(() => ListingNeedService, (listingNeedService) => listingNeedService.listing, { onDelete: "CASCADE" , onUpdate:"NO ACTION"})
   listingNeedService: ListingNeedService

   @OneToMany(() => ListingPhoto, (ListingPhoto) => ListingPhoto.listing, { onDelete: "CASCADE" , onUpdate:"NO ACTION"})
   ListingPhoto: ListingPhoto
   

   @OneToMany(() => Appointment, (appointment) => appointment.listing, { onDelete: "NO ACTION" , onUpdate:"NO ACTION"})
    appointments: Appointment[];

   @ManyToOne(() => Package, (packageE) => packageE.listings, { onDelete: "NO ACTION" , onUpdate:"NO ACTION"})
   @JoinColumn({ name: "package_id", referencedColumnName: "id" })
   package: Package;

   @ManyToOne(() => ServiceRegion, (serviceRegion) => serviceRegion.listings, { onDelete: "NO ACTION" , onUpdate:"NO ACTION"})
   @JoinColumn({ name: "service_region_id", referencedColumnName: "id" })
   serviceRegion: ServiceRegion;
}
