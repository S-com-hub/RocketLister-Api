import { Entity, Column, PrimaryGeneratedColumn, OneToMany, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../../core/repository/base.entity';
import { OrderItem } from './order-item.entity';
import { Listing } from 'src/modules/listing/entities/listing.entity';

@Entity({ name: "service_region" })
export class ServiceRegion {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    name: string;

    @Column()
    bounds: string;

    @Column()
    is_deleted: number;

    @Column()
    storage_location_id: string;

    @Column()
    color: string;

    @Column()
    type: string;

    @Column()
    code: string;

    @OneToMany(() => Listing, (listing) => listing.serviceRegion, { onDelete: "NO ACTION", onUpdate: "NO ACTION" })
    listings: Listing[];

}