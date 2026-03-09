
import { Entity, Column, PrimaryGeneratedColumn, OneToMany  } from 'typeorm';
import { BaseEntity } from '../../../core/repository/base.entity';
import {Customer}  from './customer.entity'

@Entity({ name: "title_company_has_customer" })
export class TitleCompanyHasCustomer extends BaseEntity {
    @Column()
    title_company_id: number;

    @Column()
    customer_id: number;

    @Column()
    description: string;

    @Column()
    discount_id: number;
  
}