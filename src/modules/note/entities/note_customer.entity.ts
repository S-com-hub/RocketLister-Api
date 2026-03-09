import {Entity, PrimaryColumn} from "typeorm";

@Entity({name: "note_customer"})
export class NoteCustomer {
    @PrimaryColumn({nullable: false, unsigned: true})
    note_id: number;

    @PrimaryColumn({nullable: false, unsigned: true})
    customer_id: number;
}