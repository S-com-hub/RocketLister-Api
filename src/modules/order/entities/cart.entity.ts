
import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn  } from 'typeorm';
import { Order } from './order.entity';

@Entity({ name: "cart_item" })
export class CartItem  {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    customer_id: number;

    @Column()
    data: string;

    @Column()
    created_ts: number;

    @Column()
    ordered_for: number;

}