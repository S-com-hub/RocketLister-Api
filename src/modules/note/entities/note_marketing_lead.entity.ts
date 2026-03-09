import {Column, Entity, PrimaryColumn} from "typeorm";

@Entity({name: "note_marketing_lead"})
export class NoteMarketingLead {
    @PrimaryColumn({nullable: false, unsigned: true})
    note_id: number;

    @PrimaryColumn({nullable: false, unsigned: true})
    marketing_lead_id: number;
}