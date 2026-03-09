
import { JoinColumn, JoinTable, ManyToOne, OneToMany, OneToOne  } from 'typeorm';

import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';
import { Product } from './product.entity';


@Entity({ name: "product_addon_type" })
export class ProductType  {

    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    name: string;

    @Column()
    discription: string;

    @OneToMany(() => Product, (products) => products.product_type, { onDelete: "NO ACTION" , onUpdate:"NO ACTION"})
    products: Product[];
}
