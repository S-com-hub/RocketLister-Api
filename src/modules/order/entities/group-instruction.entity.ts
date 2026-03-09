
import { Entity, Column, PrimaryGeneratedColumn, OneToMany, PrimaryColumn, ManyToOne, JoinColumn, OneToOne  } from 'typeorm';

import { Listing } from "../../listing/entities/listing.entity";
import {GroupInstructionType} from "./group-instruction-type.entity"
@Entity({ name: "group_instructions" })
export class GroupInstruction {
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

    // @ManyToOne(() => Listing, (listing) => listing.GroupInstruction, { onDelete: "CASCADE" , onUpdate:"NO ACTION"})
    // @JoinColumn({ name: "listing_id", referencedColumnName: "id" })
    // listing: Listing; 

    @OneToOne(() => GroupInstructionType, groupInstructionType => groupInstructionType.groupInstructions, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'type', referencedColumnName: 'id' })
    groupInstructionType: GroupInstructionType;
    
}