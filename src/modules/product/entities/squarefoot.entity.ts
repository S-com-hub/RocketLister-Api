import { Entity, Column, PrimaryGeneratedColumn, OneToMany, ManyToMany, JoinTable  } from 'typeorm';
import { BaseEntity } from '../../../core/repository/base.entity';
import {Customer}  from '../../user/entities/customer.entity'
import { ProductVariantPrice } from './product-variant-price.entity';
import { ProductVariantTime } from './product-variant-time.entity';
import { EnServiceTimeBudget } from './en-service-time-budget.entity';

@Entity({ name: "squarefoot_new" })
export class SquareFoot  {

    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    square_foot_range: string;

    
    @Column()
    min_range: number;

    @Column()
    max_range: number;


    @Column()
    is_deleted: number;

    @Column()
    type: number;
    
    @OneToMany(() => ProductVariantPrice, (productVariantPrice) => productVariantPrice.squarefoot)
    product_variant_price: ProductVariantPrice[];

    @OneToMany(() => ProductVariantTime, (productVarianttime) => productVarianttime.squarefoot)
    product_variant_time: ProductVariantTime[];

    @OneToMany(() => EnServiceTimeBudget, (enServiceTimeBudget) => enServiceTimeBudget.squarefoot)
    en_service_time_budget: ProductVariantTime[];
}