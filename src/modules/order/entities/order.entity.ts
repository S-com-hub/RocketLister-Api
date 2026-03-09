
import { Entity, Column, PrimaryGeneratedColumn, OneToMany, JoinColumn } from 'typeorm';
import { OrderItem } from './order-item.entity';
import { CustomerPaymentMethod } from '../../user/entities/customer-payment-method.entity'
@Entity({ name: "transaction" })
export class Order {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    customer_id: number;

    @Column()
    created_ts: number = Math.floor(Date.now() / 1000);

    @Column()
    total: number;

    @Column()
    payment_method: string;

    @Column()
    payment_transaction_id: string;


    @Column()
    payment_description: string;

    @Column()
    discount_code: string;

    @Column()
    discount_amount: number;

    @Column()
    discount_id: number;

    @Column()
    settlement_status: string;

    @Column()
    settled_date_time: string;

    @Column()
    company_id: number;

    @OneToMany(() => OrderItem, orderItem => orderItem.order)
    orderItems: OrderItem[];


    @OneToMany(() => CustomerPaymentMethod, customerPaymentMethod => customerPaymentMethod.order)
    customerPaymentMethods: CustomerPaymentMethod
}