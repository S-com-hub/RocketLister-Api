
import { Product } from 'src/modules/product/entities/product.entity';
import { ProductVariantPrice } from 'src/modules/product/entities/product-variant-price.entity';
import { Brokerage } from 'src/modules/user/entities/brokerage.entity';
import { Customer } from 'src/modules/user/entities/customer.entity';
import { JoinColumn, JoinTable, ManyToMany, ManyToOne, OneToMany, OneToOne  } from 'typeorm';

import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';
import { PackageCategory } from './package-category.entity';
import { PackageHasProduct } from './package-has-product.entity';
import { PackageHasProductVariant } from './package-has-product-variant.entity';
import { Listing } from 'src/modules/listing/entities/listing.entity';


@Entity({ name: "package" })
export class Package  {

    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    code: string;

    @Column()
    name: string;

    @Column()
    price: number;

    @Column()
    is_deleted: number;

    @Column()
    created_ts: number;

    @Column()
    cardinality: number;

    @Column()
    category_id:number;

    @Column()
    parent_package_id:number;

    @Column()
    company_id:number=2;

    @Column() 
    web_position:number; 

    @ManyToOne(type => PackageCategory, packageCategory => packageCategory.package) 
    @JoinColumn({ name: "category_id", referencedColumnName: "id" })
    package_type:PackageCategory;

    @OneToMany(() => PackageHasProduct, (packageHasProduct) => packageHasProduct.packages, { onDelete: "CASCADE" , onUpdate:"NO ACTION"})
    package_has_product: PackageHasProduct[];

    @OneToMany(() => PackageHasProductVariant, (packageHasProductVariant) => packageHasProductVariant.packages, { onDelete: "CASCADE" , onUpdate:"NO ACTION"})
    package_has_product_variant: PackageHasProductVariant[];

    @ManyToMany(() => Customer, (customer) => customer.packages, { onDelete: "NO ACTION" })
    customers: Customer[];

    @ManyToMany(() => Brokerage, (brokerage) => brokerage.packages, { onDelete: "NO ACTION" })
    brokerages: Brokerage[];


    @ManyToOne((type) => Package, packageP => packageP.parent_package,  { onDelete: "NO ACTION" , onUpdate:"NO ACTION"}) 
    @JoinColumn({ name: "parent_package_id", referencedColumnName: "id" })
    parent_package:Package;

    @OneToMany(() => Listing, (listing) => listing.package, { onDelete: "NO ACTION" , onUpdate:"NO ACTION"})
    listings: Listing[];
}
