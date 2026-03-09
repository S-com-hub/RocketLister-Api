
import { DiscountCode } from 'src/modules/discount/entities/discount-code.entity';
import { Entity, Column, PrimaryGeneratedColumn, OneToMany, ManyToMany, JoinTable, ManyToOne, JoinColumn  } from 'typeorm';
import {Customer}  from '../../user/entities/customer.entity'
import { PricingZipCode } from './pricing-zip-code.entity';
import { ProductVariantPrice } from './product-variant-price.entity';
import { StorageLocation } from 'src/modules/inventory-item/entities/storage_location.entity';
import { ProductVariantTime } from './product-variant-time.entity';

@Entity({ name: "markets" })
export class Market  {
    @PrimaryGeneratedColumn({ unsigned: true })
    id: number;

    @Column()
    name: string;

    @Column()
    default_storage_location_id: number;

    @ManyToMany(() => Customer, (customer) => customer.markets, { onDelete: "CASCADE" })
    customers: Customer[];

     @OneToMany(() => ProductVariantPrice, (productVariantPrice) => productVariantPrice.market)
    product_variant_price: ProductVariantPrice[];

    @OneToMany(() => ProductVariantPrice, (productVariantTime) => productVariantTime.market)
    product_variant_time: ProductVariantTime[];

    @OneToMany(() => PricingZipCode, (pricingZipCode) => pricingZipCode.markets)
    zip_code: PricingZipCode[];
    
    @ManyToOne(() => StorageLocation, (storageLocation) => storageLocation.markets)
    @JoinColumn({ name: "default_storage_location_id", referencedColumnName: "id" })
    storage_location: StorageLocation;

    @Column({ nullable: true, default: true, length: 32})
    status: string;
}