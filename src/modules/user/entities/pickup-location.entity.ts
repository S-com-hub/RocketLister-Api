import { Entity, Column, PrimaryGeneratedColumn, OneToMany  } from 'typeorm';
import { BaseEntity } from '../../../core/repository/base.entity';


@Entity({ name: "pickup_location" })
export class PickupLocation{
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    customer_id: number;

    @Column()
    property_address: string;

    @Column()
    unit: string;

    @Column()
    city: string;

    @Column()
    state: string;

    @Column()
    zip_code: string;

    @Column({default: ''})
    direction_discription: string;

    @Column()
    lat: number;

    @Column()
    lng: number;
  
}