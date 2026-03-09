
import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn  } from 'typeorm';

@Entity({ name: "group_instructions" })
export class GroupInstuction  {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    listing_id: number;

    @Column()
    type: number;

    @Column()
    created_ts: number;

    @Column()
    created_by: number;

    @Column()
    is_deleted: number;

    @Column()
    deleted_ts: number;

    @Column()
    note: string;

    @Column()
    customer_id: number;

    @Column()
    sticky: number;

}