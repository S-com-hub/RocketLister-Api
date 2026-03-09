import { Exclude } from 'class-transformer';
import {Entity, Column, PrimaryGeneratedColumn, OneToMany, ManyToMany, JoinTable, JoinColumn, OneToOne} from 'typeorm';
import { Brokerage } from './brokerage.entity';
import { CustomerPaymentMethod } from './customer-payment-method.entity';
import { Market } from '../../product/entities/markets.entity';
import { RiderType } from 'src/modules/installation/entities/rider-type.entity';
import { SignType } from 'src/modules/installation/entities/sign-type.entity';
import { DiscountCode } from 'src/modules/discount/entities/discount-code.entity';
import { Package } from 'src/modules/package/entities/package.entity';
import { CustomerHasPricingZipCode } from 'src/modules/product/entities/pricing-zip-code-has-customer.entity';
import { CustomerBillingAddress } from './customer-billing-address.entity';
import { ContactCustomerEmail } from 'src/modules/contact/entities/en-customer-email.entity';
import { InventoryItem } from 'src/modules/inventory-item/entities/inventory-item.entity';
import {Optional} from "@nestjs/common";
import { Listing } from 'src/modules/listing/entities/listing.entity';
import { MarketingLeads } from './marketing-lead.entity';
import {CustomerMarketingAlt} from "./customer-marketing-alt.entity";
import { CustomerMetadata } from "./customer_metadata.entity";

@Entity({ name: "customer" })
export class Customer {
    @PrimaryGeneratedColumn({ unsigned: true })
    id: number;

    @Column({ nullable: true })
    photo_filename: string = null;

    @Column()
    username: string = "";

    @Column()
    @Exclude()
    password_hash: string;

    @Column({ nullable: true })
    first_name: string;

    @Column({ nullable: true })
    last_name: string;

    @Column({ nullable: true })
    name: string;

    @Column({ default: 0 })
    created_ts: number = 0;

    @Column({ default: 0 })
    is_deleted: number = 0;

    @Column({ default: 0 })
    is_disabled: number = 0;

    @Column({ default: 2 })
    company_id: number = 2;

    @Column({ nullable: true })
    @Exclude()
    verified_ts: number = null;

    @Column({ nullable: true, default: true })
    email: string;

    @Column({ nullable: true })
    @Exclude()
    reset_key: boolean = null;

    @Column({ nullable: true })
    @Exclude()
    verify_key: string = null;

    @Column()
    phone: string = "";

    @Column()
    license_number: string = "";

    @Column()
    is_invoice_customer: boolean = false;

    @Column()
    is_vip: number = 0;

    @Column({ nullable: true, default: "NUll" })
    logo_filename: string = null;

    @Column({ default: "" })
    website_url: string = "";

    @Column({ default: "" })
    mls_login: string = "";

    @Column()
    mls_password: string = "";

    @Column()
    additional_emails: string = "";

    @Column()
    welcome_email_sent_ts: number = null;

    @Column({ default: "" })
    anet_customer_profile_id: string = null;

    @Column()
    notes: string = "";

    @Column()
    photography_preferences: string = "";

    @Column()
    marketing_has: number = 0;

    @Column()
    marketing_name: string = "";

    @Column()
    marketing_phone: string = "";

    @Column()
    marketing_email: string = "";

    @Column()
    dropbox_link: string = "";

    @Column()
    account_class: string = null;

    @Column({ nullable: true })
    account_rep: number = null;

    @Column()
    referral_from: string = "";

    @Column()
    source_name: string = "";

    @Column({ default: 0 })
    trans_coord: number = 0;

    @Column({ default: 0 })
    creditcard_access: number = 0;

    @Column()
    never_text: number = null;

    @Column({ nullable: true, default: "NUll" })
    marketing_primary_color: string = null;

    @Column({ nullable: true, default: "NUll" })
    marketing_secondary_color: string = null;

    @Column({ nullable: true, default: "NUll" })
    marketing_tertiary_color: string = null;

    @Column()
    address: string = "";

    @Column()
    city: string = "";

    @Column()
    state: string = "";

    @Column()
    zip_code: string = "";

    @Column()
    primary_market: number = null;

    @Column({ default: 0 })
    hide_order_details: number = 0;

    @Column({ default: "active" })
    account_status: string = 'active';

    @ManyToMany(() => Brokerage, (brokerage) => brokerage.customers, { onDelete: "CASCADE" })
    @JoinTable({
        name: "customer_has_brokerage",
        joinColumns: [
            { name: 'customer_id' }
        ],
        inverseJoinColumns: [
            { name: 'brokerage_id' }
        ]
    })
    brokerages: Brokerage[];

    @ManyToMany(() => Market, (market) => market.customers, { onDelete: "CASCADE" })
    @JoinTable({
        name: "customer_has_market",
        joinColumns: [
            { name: 'customer_id' }
        ],
        inverseJoinColumns: [
            { name: 'markets_id' }
        ]
    })
    markets: Market[];

    @ManyToMany(() => Package, (packages) => packages.customers, { onDelete: "CASCADE" })
    @JoinTable({
        name: "customer_has_package",
        joinColumns: [
            { name: 'customer_id' }
        ],
        inverseJoinColumns: [
            { name: 'package_id' }
        ]
    })
    packages: Package[];

    @OneToMany(() => Listing, (listing) => listing.customer, { onDelete: "NO ACTION" , onUpdate:"NO ACTION"})
    listings: Listing;

    @OneToMany(() => DiscountCode, (discountCode) => discountCode.customer)
    discount: DiscountCode[];

    @OneToMany(
        () => CustomerPaymentMethod,
        (customerPaymentMethod) => customerPaymentMethod.customer,
        { onDelete: "NO ACTION", onUpdate: "NO ACTION" }
    )
    customerPaymentMethod: CustomerPaymentMethod;

    @OneToMany(() => InventoryItem, (inventoryItem) => inventoryItem.customer, {
        onDelete: "NO ACTION",
        onUpdate: "NO ACTION"
    })
    inventory_items: InventoryItem[];

    @OneToMany(() => RiderType, (riderType) => riderType.customer, { onDelete: "NO ACTION", onUpdate: "NO ACTION" })
    rider_type: RiderType[];

    @OneToMany(() => SignType, (signType) => signType.customer, { onDelete: "NO ACTION", onUpdate: "NO ACTION" })
    sign_type: SignType[];

    @OneToMany(() => CustomerHasPricingZipCode, (customerHasPricingZipCode) => customerHasPricingZipCode.customer)
    pricing_zip_code: CustomerHasPricingZipCode[];

    @OneToMany(
        () => CustomerBillingAddress,
        (customerBillingAddress) => customerBillingAddress.customer,
        { onDelete: "NO ACTION", onUpdate: "NO ACTION" }
    )
    customerBillingAddress: CustomerBillingAddress;

    @OneToMany(() => ContactCustomerEmail, (ContactCustomerEmail) => ContactCustomerEmail.customer)
    contactCustomerEmail: ContactCustomerEmail[];

    @Optional()
    is_parent: boolean;

    @OneToOne(()=>MarketingLeads,(MarketingLeads)=>MarketingLeads.customer)
    marketingLeads:MarketingLeads;

    @OneToMany(() => CustomerMarketingAlt, (customerMarketingAlt)=>customerMarketingAlt.customer)
    marketing_alts: CustomerMarketingAlt[];

    @OneToMany(() => CustomerMetadata, (metadata) => metadata.customer)
    metadata: CustomerMetadata[];

}
