
import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn, OneToOne, OneToMany } from 'typeorm';
import { InventoryItemHasPhoto } from './inventory-item-has-photo.entity';
import { Sign } from 'src/modules/installation/entities/sign.entity';
import { Rider } from 'src/modules/installation/entities/rider.entity';
import { Customer } from 'src/modules/user/entities/customer.entity';
import { Post } from 'src/modules/installation/entities/post.entity';
import { Lockbox } from 'src/modules/installation/entities/lockbox.entity';
import { InventoryItemLocation } from './inventory-item-location.entity';
import { ListingHasInventoryItem } from 'src/modules/listing/entities/listing-has-inventory-items.entity';
import { RackInventory } from './rack_inventory.entity';
import { Flyerbox } from 'src/modules/installation/entities/flyer-box.entity';
import { Flyertube } from 'src/modules/installation/entities/flyer-tube.entity';
import { Windchain } from 'src/modules/installation/entities/windchain.entity';
import { AppointmentService } from "../../order/entities/appointment-service.entity";
import { InventoryItemStaging } from './inventory-item-staging.entity';
import { AppointmentServiceStatuses } from "../../order/enums/appointment-service-statuses";

@Entity({ name: "inventory_item" })
export class InventoryItem {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    owner_id: number;

    @Column()
    type: string;

    @Column()
    is_deleted: number;

    @Column()
    is_disabled: number;

    @Column()
    modifier: string;

    @Column()
    filed_as: string;

    @Column()
    barcode_number: number;

    @Column()
    size: string;

    @Column({
        type: 'tinyint',
        default: 0,
    })
    pending_recycle: boolean;

    @Column({
        type: 'tinyint',
        default: 0,
    })
    pending_retrieval: boolean;

    @Column({default: 0})
    install_count: number = 0;

    @OneToOne(() => InventoryItemHasPhoto, (inventoryItemHasPhoto) => inventoryItemHasPhoto.inventory_item, { onDelete: "NO ACTION", onUpdate: "NO ACTION" })
    inventory_item_has_photo: InventoryItemHasPhoto;

    @OneToOne(() => Post, (post) => post.inventory_item, { onDelete: "NO ACTION", onUpdate: "NO ACTION" })
    post: Post;

    @OneToOne(() => Lockbox, (lockbox) => lockbox.inventory_item, { onDelete: "NO ACTION", onUpdate: "NO ACTION" })
    lockbox: Lockbox;

    @OneToOne(() => Flyerbox, (lockbox) => lockbox.inventory_item, { onDelete: "NO ACTION", onUpdate: "NO ACTION" })
    flyerbox: Flyerbox;

    @OneToOne(() => Flyertube, (lockbox) => lockbox.inventory_item, { onDelete: "NO ACTION", onUpdate: "NO ACTION" })
    flyertube: Flyertube;

    @OneToOne(() => Windchain, (lockbox) => lockbox.inventory_item, { onDelete: "NO ACTION", onUpdate: "NO ACTION" })
    windchain: Windchain;

    @OneToOne(() => Rider, (rider) => rider.inventory_item, { onDelete: "NO ACTION", onUpdate: "NO ACTION" })
    rider: Rider;

    @OneToOne(() => Sign, (sign) => sign.inventory_item, { onDelete: "NO ACTION", onUpdate: "NO ACTION" })
    sign: Sign;

    @ManyToOne(() => Customer, (customer) => customer.inventory_items, { onDelete: "NO ACTION", onUpdate: "NO ACTION" })
    @JoinColumn({ name: "owner_id", referencedColumnName: "id" })
    customer: Customer;

    @OneToMany(() => InventoryItemLocation,
      (inventoryItemLocation) => inventoryItemLocation.inventoryItem,
      { onDelete: "CASCADE", onUpdate: "NO ACTION" })
    inventory_item_location: InventoryItemLocation[];

    @OneToMany(() => ListingHasInventoryItem, (listingHasInventoryItem) => listingHasInventoryItem.inventoryItem, { onDelete: "CASCADE", onUpdate: "NO ACTION" })
    listing_has_inventory_item: ListingHasInventoryItem[];

    @OneToMany(() => RackInventory, (rackInventory) => rackInventory.inventoryItem, { onDelete: "CASCADE", onUpdate: "NO ACTION" })
    rack_inventory: RackInventory[];

    @OneToMany(() => AppointmentService,
      (appointmentService) => appointmentService.inventoryItem,
      { onDelete: "CASCADE", onUpdate: "NO ACTION" })
    appointment_service: AppointmentService[];

    @OneToMany(() => InventoryItemStaging,
      (inventoryItemStaging) => inventoryItemStaging.inventoryItem,
      { onDelete: "CASCADE", onUpdate: "NO ACTION"})
    inventory_item_staging: InventoryItemStaging[];

    filename: string;

    getLatestStaging() {
      let staging = this.inventory_item_staging;
      if (!staging) return null;
      let sorted = staging.sort((a, b) => b.id - a.id);
      for (const inventoryItemStaging of sorted) {
        if (inventoryItemStaging.is_deleted === false) {
          return inventoryItemStaging;
        }
      }
      return null;
    }

    getLatestLocation() {
      let locations = this.inventory_item_location;
      let sorted = locations.sort((a, b) => b.id - a.id);
      for (const inventoryItemLocation of sorted) {
        if (inventoryItemLocation.end_ts === null) {
          return inventoryItemLocation;
        }
      }
      return null;
    }

    getlatestAppointmentService() {
      let services = this.appointment_service;
      let sorted = services.sort((a, b) => b.id - a.id);
      for (const appointmentService of sorted) {
        //check status
        if (appointmentService.getStatus().status !== AppointmentServiceStatuses.REMOVED) {
          return appointmentService;
        }
      }
      return null;
    }

    hasActiveAppointmentService() {
      const services = this.appointment_service;
      let hasActive = false;
      //if (services.length === 0) return false;
      for (const service of services) {
        if (service.getStatus().status !== AppointmentServiceStatuses.REMOVED) {
          hasActive = true;
        }
      }
      return hasActive;
    }

    getLastListing() {
      const sorted = this.inventory_item_location.sort((a, b) => b.id - a.id);
      for (const inventoryItemLocation of sorted) {
        if (inventoryItemLocation.listing_id !== null) {
          return inventoryItemLocation;
        }
      }
      return null;
    }

    getAssignedListing() {
      const sorted = this.listing_has_inventory_item.sort((a, b) => b.id - a.id);
      for (const listing of sorted) {
        if (listing.end_ts === null) {
          return listing;
        }
      }
      return null;
    }
}