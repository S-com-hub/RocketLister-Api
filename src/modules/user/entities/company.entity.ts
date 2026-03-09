
import { Entity, Column, PrimaryGeneratedColumn, OneToMany  } from 'typeorm';
import { BaseEntity } from '../../../core/repository/base.entity';
import {Customer}  from './customer.entity'

@Entity({ name: "company" })
export class Company extends BaseEntity {
    @Column()
    name: string;

    @Column()
    phone: string;

    @Column()
    email: string;

    @Column()
    address: string;

    @Column()
    city_state_zip: string;

    @Column()
    website: string;
  
}