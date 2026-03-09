
import { DiscountCode } from 'src/modules/discount/entities/discount-code.entity';
import { JoinColumn, JoinTable, ManyToOne, OneToMany, OneToOne  } from 'typeorm';

import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';
import { BaseEntity } from '../../../core/repository/base.entity';
import { PackageHasProductVariant } from './package-has-product-variant.entity';
import { Package } from './package.entity';


@Entity({ name: "package_has_product_varient_discount" })
export class PackageHasProductVariantDiscount  {

    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    package_product_variant_id: number;

    @Column()
    discount_id: number;
    
    @Column()
    price: number;

    @ManyToOne(() => DiscountCode, (discountCode) => discountCode.package_product_variant_discount, { onDelete: "NO ACTION" , onUpdate:"NO ACTION"})
    @JoinColumn({ name: "discount_id", referencedColumnName: "id" })
    discount: DiscountCode;


    @ManyToOne(() => PackageHasProductVariant, (productVariantPrice) => productVariantPrice.package_product_variant_discount, { onDelete: "CASCADE" , onUpdate:"CASCADE"})
    @JoinColumn({ name: "package_product_variant_id", referencedColumnName: "id" })
    package_product_variant_price: PackageHasProductVariant;
}
