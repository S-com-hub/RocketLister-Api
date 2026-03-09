import {Column, Entity, PrimaryColumn} from "typeorm";

@Entity({name: "note_listing"})
export class NoteListing {
    @PrimaryColumn({nullable: false, unsigned: true})
    note_id: number;

    @PrimaryColumn({nullable: false, unsigned: true})
    listing_id: number;
}