import {Column, Entity, PrimaryGeneratedColumn} from "typeorm";

@Entity({name: "note"})
export class Note {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({nullable: true, default: null})
    admin_id: number;

    @Column({nullable: true, default: null})
    customer_id: number;

    @Column({nullable: true, default: null})
    asset_item_id: number;

    @Column({type: "varchar", length: 32})
    note_type: string;

    @Column()
    created_ts: number;

    @Column({type: "longtext"})
    note: string;

    @Column({nullable: true, default: null})
    read_ts: number;

    @Column({nullable: true, default: null})
    incident_id: number;

    @Column({nullable: true, default: null})
    task_id: number;
}