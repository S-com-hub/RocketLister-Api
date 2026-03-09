
import { Exclude } from 'class-transformer';
import { Entity, Column, PrimaryGeneratedColumn, OneToMany, ManyToOne, JoinColumn } from 'typeorm';
import { Customer } from './customer.entity'
import { Order } from "../../order/entities/order.entity"
@Entity({ name: "customer_payment_method" })
export class CustomerPaymentMethod {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    customer_id: number;

    @Column()
    description: string;

    @Column()
    @Exclude()
    anet_payment_profile_id: string;

    @Column()
    company_id: number;

    @Column()
    is_primary: number;

    first_name: string;

    last_name: string;

    @ManyToOne(() => Customer, (customer) => customer.customerPaymentMethod, { onDelete: "NO ACTION", onUpdate: "NO ACTION" })
    @JoinColumn({ name: "customer_id", referencedColumnName: "id" })
    customer: Customer;


    @ManyToOne(() => Order, (order) => order.customerPaymentMethods)
    @JoinColumn([
        { name: 'description', referencedColumnName: 'payment_description' },
        { name: 'customer_id', referencedColumnName: 'customer_id' }
    ])
    order: Order
}