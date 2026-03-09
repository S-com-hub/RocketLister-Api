
import { DiscountCode } from 'src/modules/discount/entities/discount-code.entity';
import { Entity, Column, PrimaryGeneratedColumn, OneToMany, ManyToMany, JoinTable, ManyToOne, JoinColumn  } from 'typeorm';
import { BaseEntity } from '../../../core/repository/base.entity';
import {Customer}  from '../../user/entities/customer.entity'
import { Product } from './product.entity';
import { ProductVariantPrice } from './product-variant-price.entity';
import { ProductVariantTime } from './product-variant-time.entity';

@Entity({ name: "product_variant_has_discount" })
export class ProductVariantHasDiscount  {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    product_variant_id: number;

    @Column()
    discount_id: number;

    @Column()
    visibility: number;

    @Column()
    price: number;

    @ManyToOne(() => DiscountCode, (discountCode) => discountCode.product_variant_discount, { onDelete: "NO ACTION" , onUpdate:"NO ACTION"})
    @JoinColumn({ name: "discount_id", referencedColumnName: "id" })
    discount: DiscountCode;


    @ManyToOne(() => ProductVariantPrice, (productVariantPrice) => productVariantPrice.product_variant_discount, { onDelete: "CASCADE" , onUpdate:"CASCADE"})
    @JoinColumn({ name: "product_variant_id", referencedColumnName: "id" })
    product_variant_price: ProductVariantPrice;

    @ManyToOne(() => ProductVariantTime, (productVariantTime) => productVariantTime.product_variant_discount, { onDelete: "CASCADE" , onUpdate:"CASCADE"})
    @JoinColumn({ name: "product_variant_id", referencedColumnName: "id" })
    product_variant_time: ProductVariantTime;
    
}