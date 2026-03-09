import { Inject, Injectable } from "@nestjs/common";
import { NoteRepository } from "../repositories/note.repository";
import { NoteListingRepository } from "../repositories/note_listing.repository";
import { NoteCustomerRepository } from "../repositories/note_customer.repository";
import { EntityManager, QueryRunner } from "typeorm";
import { Note } from "../entities/note.entity";
import { NoteListing } from "../entities/note_listing.entity";
import { NoteCustomer } from "../entities/note_customer.entity";
import { NoteMarketingLeadRepository } from "../repositories/note_marketing_lead.repository";
import { NoteInventoryItemRepository } from "../repositories/note_inventory.repository";
import { NoteInventoryItem } from "../entities/note_inventory_item.entity";

@Injectable()
export class NoteService {
    constructor(
        @Inject(NoteRepository)
        private readonly noteRepo: NoteRepository,
        @Inject(NoteListingRepository)
        private readonly noteListingRepo: NoteListingRepository,
        @Inject(NoteCustomerRepository)
        private readonly noteCustomerRepo: NoteCustomerRepository,
        @Inject(NoteMarketingLeadRepository)
        private readonly noteMarketingLeadRepo: NoteMarketingLeadRepository,
        @Inject(NoteInventoryItemRepository)
        private readonly noteInventoryRepo: NoteInventoryItemRepository
    ) {
    }

    async createCustomerLog(logMessage: string, customerId: number, queryRunner: QueryRunner | null, adminId: number = 47913) {
        if (queryRunner) {
            const newNote = await queryRunner.manager.save(Note, {
                note: logMessage,
                note_type: "log",
                created_ts: Math.floor(Date.now() / 1000),
                customer_id: customerId,
                admin_id: customerId ? null : adminId
            });

            await queryRunner.manager.save(NoteCustomer, {
                note_id: newNote.id,
                customer_id: customerId
            })
        } else {
            //create note
            const newNote = await this.noteRepo.create({
                note: logMessage,
                note_type: "log",
                created_ts: Math.floor(Date.now() / 1000),
                customer_id: customerId,
                admin_id: customerId ? null : adminId
            })
            //create note customer
            await this.noteCustomerRepo.create({
                note_id: newNote.id,
                customer_id: customerId
            })
        }
    }
    async createListingLog(logMessage: string, listingId: number, customerId: number = null, adminId: number = 47913) {
        //create note
        const newNote = await this.noteRepo.create({
            note: logMessage,
            note_type: "log",
            created_ts: Math.floor(Date.now() / 1000),
            customer_id: customerId,
            admin_id: customerId ? null : adminId
        })
        //create note listing
        await this.noteListingRepo.create({
            note_id: newNote.id,
            listing_id: listingId
        })
    }

    async createTransactionalListingLog(queryRunner: QueryRunner, logMessage: string, listingId: number, customerId: number = null, adminId: number = 47913) {
        //create note
        const newNote = await queryRunner.manager.save(Note, {
            note: logMessage,
            note_type: "log",
            created_ts: Math.floor(Date.now() / 1000),
            customer_id: customerId,
            admin_id: customerId ? null : adminId
        });

        //create note listing
        await queryRunner.manager.save(NoteListing, {
            note_id: newNote.id,
            listing_id: listingId
        });
    }

    async createListingMessage(logMessage: string, listingId: number, customerId: number = null, adminId: number = 47913) {
        //create note
        const newNote = await this.noteRepo.create({
            note: logMessage,
            note_type: "message",
            created_ts: Math.floor(Date.now() / 1000),
            customer_id: customerId,
            admin_id: customerId ? null : adminId
        })
        //create note listing
        await this.noteListingRepo.create({
            note_id: newNote.id,
            listing_id: listingId
        })
    }
    async createMarketingNote(logMessage: string, marketingLeadId: number) {
        //create note
        const newNote = await this.noteRepo.create({
            note: logMessage,
            note_type: "note",
            created_ts: Math.floor(Date.now() / 1000),
            customer_id: null,
            admin_id: 47913
        })
        //create marketing lead note
        await this.noteMarketingLeadRepo.create({
            note_id: newNote.id,
            marketing_lead_id: marketingLeadId
        })
    }

    async createInventoryLog(logMessage: string, customerId: number, inventoryItemId, queryRunner: QueryRunner | null, adminId: number = 47913) {
        if(queryRunner){
           const newNote = await queryRunner.manager.save(Note, {
            note: logMessage,
            note_type: "log",
            created_ts: Math.floor(Date.now() / 1000),
            customer_id: customerId,
            admin_id: customerId ? null : adminId
        });
        if (Array.isArray(inventoryItemId)) {
            await Promise.all(inventoryItemId.map(id =>
            queryRunner.manager.save(NoteInventoryItem, {
                note_id: newNote.id,
                inventory_item_id:id
            })
            ));
        } else {
            await queryRunner.manager.save(NoteInventoryItem, {
            note_id: newNote.id,
            inventory_item_id: inventoryItemId
            });
        }} else {
              const newNote = await this.noteRepo.create({
                note: logMessage,
                note_type: "log",
                created_ts: Math.floor(Date.now() / 1000),
                customer_id: customerId,
                admin_id: customerId ? null : adminId
            })
            await this.noteInventoryRepo.create({
                note_id: newNote.id,
                inventory_item_id: inventoryItemId
            })
        }
    }
}