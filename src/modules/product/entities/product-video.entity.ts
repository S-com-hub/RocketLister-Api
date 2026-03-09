
import { Entity, Column, PrimaryGeneratedColumn, OneToMany, ManyToMany, JoinTable, ManyToOne, JoinColumn  } from 'typeorm';
import { BaseEntity } from '../../../core/repository/base.entity';
import {Customer}  from '../../user/entities/customer.entity'
import { Product } from './product.entity';

@Entity({ name: "product_videos" })
export class ProductVideo  {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    url: string;

    @Column()
    description: string;

    @Column()
    product_id: number;

    @Column()
    thumbnail_url:string;

    @Column()
    duration: number;

    @ManyToOne(() => Product, (product) => product.product_videos)
    @JoinColumn({ name: "product_id" })
    product: Product;
    
}