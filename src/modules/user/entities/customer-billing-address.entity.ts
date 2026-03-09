
import { Entity, Column, PrimaryGeneratedColumn, OneToMany, ManyToOne, JoinColumn  } from 'typeorm';
import { BaseEntity } from '../../../core/repository/base.entity';
import {Customer}  from './customer.entity'

@Entity({ name: "customer_billing_address" })
export class CustomerBillingAddress {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    customer_id: number;

    @Column()
    address: string;

    @Column()
    city: string;

    @Column()
    state: string;

    @Column()
    zipcode: string;

    @ManyToOne(() => Customer, (customer) => customer.customerBillingAddress, { onDelete: "CASCADE" , onUpdate:"CASCADE"})
    @JoinColumn({ name: "customer_id", referencedColumnName: "id" })
    customer: Customer;
  
}