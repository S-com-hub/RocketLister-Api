import { ProductVariantPrice } from 'src/modules/product/entities/product-variant-price.entity';
import { JoinColumn, ManyToOne, OneToMany } from 'typeorm';

import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';
import { Package } from './package.entity';
import { PackageHasProductVariantDiscount } from './package_has_product_varient_discount.entity';
import { ProductVariantTime } from 'src/modules/product/entities/product-variant-time.entity';


@Entity({ name: "package_has_product_variant" })
export class PackageHasProductVariant  {

    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    product_variant_id: number;

    @Column()
    package_id: number;

    @Column()
    price: number;

    @ManyToOne(() => Package, packages=> packages.package_has_product)
    @JoinColumn({ name: "package_id", referencedColumnName: "id" })
    packages:Package

    @ManyToOne(() => ProductVariantPrice, productVariantPrice=> productVariantPrice.package_has_product_variant, { onDelete: "CASCADE" , onUpdate:"NO ACTION"})
    @JoinColumn({ name: "product_variant_id", referencedColumnName: "id" })
    product_variant_price: ProductVariantPrice

    @ManyToOne(() => ProductVariantTime, productVariantTime=> productVariantTime.package_has_product_variant, { onDelete: "CASCADE" , onUpdate:"NO ACTION"})
    @JoinColumn({ name: "product_variant_id", referencedColumnName: "id" })
    product_variant_time: ProductVariantTime

    @OneToMany(() => PackageHasProductVariantDiscount, (productVariantHasDiscount) => productVariantHasDiscount.package_product_variant_price, { onDelete: "CASCADE" , onUpdate:"CASCADE"})
    package_product_variant_discount: PackageHasProductVariantDiscount[];
}
