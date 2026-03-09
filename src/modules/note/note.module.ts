import {Module} from "@nestjs/common";
import {TypeOrmModule} from "@nestjs/typeorm";
import {Note} from "./entities/note.entity";
import {NoteRepository} from "./repositories/note.repository";
import {NoteListing} from "./entities/note_listing.entity";
import {NoteCustomer} from "./entities/note_customer.entity";
import {NoteService} from "./services/note.service";
import {NoteListingRepository} from "./repositories/note_listing.repository";
import {NoteCustomerRepository} from "./repositories/note_customer.repository";
import { NoteMarketingLead } from "./entities/note_marketing_lead.entity";
import { NoteMarketingLeadRepository } from "./repositories/note_marketing_lead.repository";
import { NoteInventoryItem } from "./entities/note_inventory_item.entity";
import { NoteInventoryItemRepository } from "./repositories/note_inventory.repository";

@Module({
    imports: [TypeOrmModule.forFeature(
        [
            Note,
            NoteListing,
            NoteCustomer,
            NoteMarketingLead,
            NoteInventoryItem
        ]
    )],
    providers: [
        NoteRepository,
        NoteService,
        NoteListingRepository,
        NoteCustomerRepository,
        NoteMarketingLeadRepository,
        NoteInventoryItemRepository
    ],
    exports: [
        NoteRepository,
        NoteService,
        NoteListingRepository,
        NoteCustomerRepository
    ]
})
export class NoteModule {}