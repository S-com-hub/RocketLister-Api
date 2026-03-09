
import { Entity, Column, PrimaryGeneratedColumn, OneToMany, ManyToMany, JoinTable, ManyToOne, JoinColumn  } from 'typeorm';
import { BaseEntity } from '../../../core/repository/base.entity';
import {Customer}  from '../../user/entities/customer.entity'
import { Product } from './product.entity';

@Entity({ name: "product_photos" })
export class ProductPhoto  {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    image_url: string;

    @Column()
    discription: number;

    @Column()
    product_id: number;

    @ManyToOne(() => Product, (product) => product.product_photos)
    @JoinColumn({ name: "product_id" })
    product: Product;
    
}