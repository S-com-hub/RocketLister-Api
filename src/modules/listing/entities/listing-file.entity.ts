import {Column, Entity, PrimaryGeneratedColumn} from "typeorm";

@Entity({name: "listing_file"})
export class ListingFile {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    listing_id: number;

    @Column()
    filename: string;

    @Column()
    display_order: number;

}