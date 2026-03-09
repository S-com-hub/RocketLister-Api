import {Column, Entity, PrimaryColumn} from "typeorm";

@Entity({name: "note_inventory_item"})
export class NoteInventoryItem {
    @PrimaryColumn({nullable: false, unsigned: true})
    note_id: number;

    @PrimaryColumn({nullable: false, unsigned: true})
    inventory_item_id: number;
}