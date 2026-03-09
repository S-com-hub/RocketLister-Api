
import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn  } from 'typeorm';
import { Order } from './order.entity';
import { Product } from 'src/modules/product/entities/product.entity';
@Entity({ name: "transaction_item" })
export class OrderItem  {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    listing_id: number;

    @Column()
    transaction_id: number;

    @Column()
    package_id: number;

    @Column()
    product_id: number;

    @Column()
    description: string="";

    @Column()
    price: number;

    @Column()
    refund_ts:number;

    @ManyToOne(() => Order, (order) => order.orderItems)
    @JoinColumn({ name: 'transaction_id' }) 
    order: Order;

    @ManyToOne(() => Product, (products) => products.orderItem)
    @JoinColumn({ name: 'product_id' ,referencedColumnName:'id' }) 
    product: Product;

}