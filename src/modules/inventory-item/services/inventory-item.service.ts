import { Injectable, Inject, InternalServerErrorException } from '@nestjs/common';
import { CustomersRepository } from 'src/modules/user/repositories/customer.repository';
import { InventoryItemsRepository } from '../repositories/inventory-item.repository'
import { InventoryStagingStatuses } from '../enums/inventory-staging-statuses.enum';
import { InventoryItemLocationsRepository } from '../repositories/inventory-item-location.repository';
import { DataSource, In, QueryRunner } from 'typeorm';
import { NoteService } from 'src/modules/note/services/note.service';
import { InventoryItemStaging } from '../entities/inventory-item-staging.entity';
import { InventoryItem } from '../entities/inventory-item.entity';
import { AppointmentServicesRepository } from "../../order/repositories/appointment-service.repository";
import { AppointmentServiceStatus } from "../../order/entities/appointment-service-status.entity";
import { AppointmentServiceStatuses } from "../../order/enums/appointment-service-statuses";
import { GroupInstruction } from "../../order/entities/group-instruction.entity";
import { GroupInstructionTypes } from "../../order/enums/group-instruction-type.enum";
import { ListingHasInventoryItem } from "../../listing/entities/listing-has-inventory-items.entity";
import { InventoryItemStagingRepository } from "../repositories/inventory-item-staging.repository";
import { LockboxesRepository } from 'src/modules/installation/repositories/lockbox/lockbox.repository';

@Injectable()
export class InventoryItemService {
    constructor(
        @Inject(CustomersRepository.name)
        private readonly customerRepository: CustomersRepository,
        @Inject(InventoryItemsRepository.name)
        private readonly inventoryItemsRepository: InventoryItemsRepository,
        @Inject(InventoryItemLocationsRepository.name)
        private readonly inventoryItemLocationsRepository: InventoryItemLocationsRepository,
        private readonly noteService: NoteService,
        private dataSource: DataSource,
        @Inject(AppointmentServicesRepository.name)
        private readonly appointmentServiceRepo: AppointmentServicesRepository,
        @Inject(InventoryItemStagingRepository)
        private readonly inventoryStagingRepo: InventoryItemStagingRepository,
        @Inject(LockboxesRepository.name)
        private readonly lockboxesRepository: LockboxesRepository,
    ) { }
    async findInventoryitemList(customer_id: number): Promise<any> {
        try {
            const result = {
                mainAccount: {},
                childAccount: { data: [] }
            }

            const mainCustomer = await this.customerRepository.getOneById(customer_id);
            result.mainAccount = await this.getInventoryListItem(customer_id, mainCustomer.name);
            //child account 
            const childCustomer = await this.customerRepository.getAll({ trans_coord: customer_id }, null, null);
            await Promise.all(childCustomer[0].map(async (child) => {
                const childAccountData = await this.getInventoryListItem(child.id, child.name);
                result.childAccount.data.push(childAccountData);
            }));

            return result; 
        }
        catch (error) {
            console.error(error)
            throw new InternalServerErrorException(error.message)
        }
    }
    getInventoryListItem = async (id: number, name: string) => {
        //const itemTypes = ['post', 'flyer_tube', 'flyer_box', 'windchain'];
        const itemTypes = ['flyer_tube', 'flyer_box'];
        const data = await this.inventoryItemsRepository.getCustomerInventory(id);
        if (data.length > 0) {
            const uniqueIdsRider = [...new Set(data.map(item => item?.rider_type_id))];
            uniqueIdsRider.forEach(id => {
                if (id) {
                    itemTypes.push(`rider-${id}`);
                }

            });
            const uniqueSign = [...new Set(data.map(item => item?.sign_type_id))];
            uniqueSign.forEach(id => {
                if (id) {
                    itemTypes.push(`sign-${id}`);
                }
            }
            );
            const uniqueLockboxType = [...new Set(data.map(item => item?.lockbox_type))];
            uniqueLockboxType.forEach(type => {
                itemTypes.push('lockbox-' + type);
            }
            );

        }

        const inventoryItem = itemTypes.map(type => ({
            data: {},
            item: [],
            installedCount: 0,
            storageCount: 0,
            assignedListing: 0,
            recycledCount: 0,
            pendingRecycledCount: 0,
            pendingRetrievalCount: 0,
            removedByAgentCount: 0,
            customerName: name,
            hasScheduledItem: false,
        }));

        return await this.getInventoryItemListData(itemTypes, data, inventoryItem)

    }
    getInventoryItemListData = async (itemTypes: string[], data: any, inventoryItem: any) => {
        if (data.length > 0) {
            for (const item of data) {
                let index;
                let builtItem;
                let isDuplicate: boolean;
                const getListAndLocation = await this.getListingAndLocation(item);

                if (item.type === 'rider') {
                    index = itemTypes.indexOf(`rider-${item?.rider_type_id}`);
                    if (index !== -1) {
                        const itemData = {
                            id: item?.rider_type_id,
                            type: `rider - ${item.rider_type_description}`,
                            thumbUrl: item?.rider_filename,
                            description: item?.rider_type_description
                        };
                        inventoryItem[index].data = itemData;

                        const riderField = {
                            id: item.rider_type_id,
                            description: item.rider_type_description
                        }
                        const selectedRiderFields = {
                            rider_type: riderField
                        };

                        builtItem = {
                            ...await this.buildInventoryItem(item, getListAndLocation),
                            rider: selectedRiderFields,
                            latest_stage: getListAndLocation?.inventoryStage
                        };

                    }

                }
                if (item.type === 'sign') {
                    index = itemTypes.indexOf(`sign-${item?.sign_type_id}`);
                    if (index !== -1) {

                        const itemData = {
                            id: item?.sign_type_id,
                            type: `sign - ${item?.sign_type_description}`,
                            thumbUrl: item?.sign_filename,
                            description: item?.sign_type_description
                        };
                        inventoryItem[index].data = itemData;

                        const riderField = {
                            id: item?.sign_type_id,
                            description: item?.sign_type_description
                        }
                        const selectedRiderFields = {
                            sign_type: riderField
                        };
                        builtItem = {
                            ...await this.buildInventoryItem(item, getListAndLocation),
                            sign: selectedRiderFields,
                            latest_stage: getListAndLocation?.inventoryStage
                        };
                    }
                }
                if (item.type === 'lockbox') {
                    index = itemTypes.indexOf(`lockbox-${item?.lockbox_type}`);
                    if (index !== -1) {
                        const itemData = {
                            id: item?.id,
                            type: `lockbox - ${item?.lockbox_type}`,
                            description: item?.lockbox_type
                        };
                        inventoryItem[index].data = itemData;

                        const lockboxObj = {
                            cbs_code: item?.lockbox_cbs_code,
                            serial_number: item?.lockbox_serial_number,
                            shackle_code: item?.lockbox_shackle_code,
                            type: item?.lockbox_type

                        }
                        builtItem = {
                            ...await this.buildInventoryItem(item, getListAndLocation),
                            lockbox: lockboxObj,
                            latest_stage: getListAndLocation?.inventoryStage
                        };
                    }
                }

                if (item.type === 'flyer_tube' || item.type === 'windchain' || item.type === 'flyer_box') {
                    index = itemTypes.indexOf(item.type);
                    if (index !== -1) {
                        if (item.type === 'post') {
                            const itemData = {
                                id: item?.id,
                                type: item?.type,
                                thumbUrl: item?.post_filename,
                                description: item?.post_type_description
                            };
                            inventoryItem[index].data = itemData;

                        } else {
                            const itemData = {
                                id: item?.id,
                                type: item?.type,
                                description: item?.type
                            };
                            inventoryItem[index].data = itemData;
                        }

                        if (item.type === 'post') {
                            const postField = {
                                id: item?.post_type_id,
                                description: item?.post_type_description,
                            }
                            const selectedPostFields = {
                                post_type: postField
                            };
                            const postItems = {
                                ...await this.buildInventoryItem(item, getListAndLocation),
                                post: selectedPostFields
                            };
                        } else {
                            const inventoryItems = {
                                ...await this.buildInventoryItem(item, getListAndLocation),
                            };
                        }
                        if (item?.storageLocation_id == 9) {
                            inventoryItem[index].removedByAgentCount++;
                        }
                        if (item?.listing_id !== null) {
                            inventoryItem[index].installedCount++;
                        } else if (item?.assigned_listing_id) {
                            inventoryItem[index].assignedListing++;
                        } else if (item?.storageLocation_id !== null) {
                            if ([9, 14, 15, 16].indexOf(item?.storageLocation_id) === -1) {
                                inventoryItem[index].storageCount++
                            }
                        }

                    }
                }

                if (['sign', 'rider'].includes(item.type)) {
                    isDuplicate = inventoryItem[index].item.some(existingItem => existingItem.id === builtItem.id);
                } else {
                    isDuplicate = false;
                }

                if (!isDuplicate) inventoryItem[index].item.push(builtItem);

                //TODO in what scenario is builtItem undefined
                //items can only count towards one bucket
                if (
                  (builtItem?.latest_stage?.stage === InventoryStagingStatuses.RECYCLED ||
                    builtItem?.storageLocation.id === 15
                  ) &&
                  !isDuplicate
                ) {
                    inventoryItem[index].recycledCount++;
                } else if ((builtItem?.latest_stage?.stage === InventoryStagingStatuses.PENDING_RECYCLE || builtItem?.pending_recycle) && !isDuplicate) {
                    inventoryItem[index].pendingRecycledCount++;
                } else if ((builtItem?.latest_stage?.stage === InventoryStagingStatuses.PENDING_RETRIEVAL || builtItem?.pending_retrieval) && !isDuplicate) {
                    inventoryItem[index].pendingRetrievalCount++;
                } else if (item?.listing_id && !isDuplicate) {
                    inventoryItem[index].installedCount++;
                } else if (item?.assigned_listing_id) {
                    inventoryItem[index].assignedListing++;
                } else if ([9, 14].includes(item?.storageLocation_id)) {
                    inventoryItem[index].removedByAgentCount++;
                } else if (item?.storageLocation_id && !isDuplicate) {
                    const storageLocationId = parseInt(item?.storageLocation_id);
                    if ([9, 14, 15, 16].indexOf(storageLocationId) === -1) {
                        inventoryItem[index].storageCount++
                    }
                }

                //check if item is scheduled
                if (item.appointment_service_status_status === 'active') {
                  inventoryItem[index].hasScheduledItem = true;
                }
            }
        }

        return inventoryItem;
    }


    getListingAndLocation = async (item: any) => {
        let listSelected = {};
        let locationSelect = {};
        let inventoryStage = { stage: item?.latest_stage, inventory_item_id: item?.staging_inventory_item_id };
        if (item?.listing_address !== null || item?.listing_lat !== null || item?.listing_lng !== null || item?.listing_state !== null || item?.listing_zip_code !== null) {
            listSelected = {
                address: item?.listing_address,
                city: item?.listing_city,
                customer_id: item?.customer_id,
                id: item?.listing_id,
                lat: item?.listing_lat,
                lng: item?.listing_lng,
                state: item?.listing_state,
                zip_code: item?.listing_zip_code
            };
        }
        if (item?.storageLocation_id !== null || item?.storageLocation_name !== null || item?.storageLocation_lng !== null) {
            locationSelect = {
                id: item?.storageLocation_id,
                lat: item?.storageLocation_lat,
                lng: item?.storageLocation_lng,
                name: item?.storageLocation_name,
            };
        }
        return { listSelected, locationSelect, inventoryStage }

    }
    async buildInventoryItem(item, getListAndLocation) {
        return {
            id: item.id,
            type: item.type,
            filed_as: item.filed_as,
            barcode_number: item.barcode_number,
            is_disabled: item.is_disabled,
            listing: getListAndLocation.listSelected,
            storageLocation: getListAndLocation.locationSelect,
            assigned_listing: item.assigned_listing_id ? item.assigned_listing_address : null,
            assigned_listing_status: item.assigned_listing_id ? item.assigned_listing_status : null,
            removed_date: item.removed_date,
            appointment: item.appointment_id ? {
                id: item.appointment_id,
                scheduled_date: item.appointmentScheduledDate,
                appointmentServiceStatus: item.appointment_service_status_id ? {
                    id: item.appointment_service_status_id,
                    status: item.appointment_service_status_status
                } : null
            } : null,
            pending_recycle: item.pending_recycle,
            pending_retrieval: item.pending_retrieval,
        };
    }
    async recycleInventoryItems(
        userId: number,
        inventoryItems: { inventoryId: number; listingId?: number }[],
        itemTypeDescription: string,
        action: string
    ) {
        const queryRunner: QueryRunner = this.dataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();
        try {
            const itemIds = inventoryItems.map(i => i.inventoryId);
            const filter = { id: In(itemIds) };
            const [items, count] = await this.inventoryItemsRepository.getAll(filter, null,
                [
                    'inventory_item_location', 'inventory_item_staging', 'appointment_service', 'appointment_service.appointmentServiceStatuses',
                    'appointment_service.appointment', 'listing_has_inventory_item'
                ]);
            const activeCount = await this.getActiveAppointmentCount(items);
            const isRecycle = action === InventoryStagingStatuses.RECYCLED as string;
            const pendingStage = isRecycle
                ? InventoryStagingStatuses.PENDING_RECYCLE
                : InventoryStagingStatuses.PENDING_RETRIEVAL;

            const pendingFlag = isRecycle ? InventoryStagingStatuses.PENDING_RECYCLE : InventoryStagingStatuses.PENDING_RETRIEVAL;
            const oppositeFlag = isRecycle ? InventoryStagingStatuses.PENDING_RETRIEVAL: InventoryStagingStatuses.PENDING_RECYCLE;
            const blockedStages = [
                InventoryStagingStatuses.INSTALLED,
                InventoryStagingStatuses.STAGED,
                InventoryStagingStatuses.OUTBOUND
            ];
            const inventoryLogs = isRecycle
                ? 'Confirmed for pending recycle'
                : 'Confirmed for pending retrieval';

            const updateStagingIds: number[] = [];
            const updateFlagIds: number[] = [];
            const customerLogs = `Item Type: ${itemTypeDescription}, Inventory Item Ids: ${itemIds.join(', ')}, ${isRecycle ? 'confirmed for pending recycle' : 'confirmed for pending retrieval'}`;

            for (const item of items) {
                const itemId = item.id;
                const isAtListing = item.getLatestLocation().listing_id !== null;
                const latestStaging = item.getLatestStaging()?.stage as InventoryStagingStatuses;

                if (!isAtListing && (!blockedStages.includes(latestStaging) || !latestStaging)) {
                    if (latestStaging) {
                        const lastStaging = item.getLatestStaging();
                        lastStaging.is_deleted = true;
                        await queryRunner.manager.save(InventoryItemStaging, lastStaging);
                    }
                    //add new entry
                    await queryRunner.manager.save(InventoryItemStaging, {
                        inventory_item_id: item.id,
                        stage: pendingStage
                    });
                } else {
                    updateFlagIds.push(itemId);
                }

                if (item.hasActiveAppointmentService()) {
                    const service = item.getlatestAppointmentService();
                    const serviceStatus = service.getStatus();
                    await queryRunner.manager.update(AppointmentServiceStatus, { id: serviceStatus.id }, { end_datetime: new Date() });

                    await queryRunner.manager.save(AppointmentServiceStatus, {
                        appointment_service_id: service.id,
                        status: AppointmentServiceStatuses.REMOVED,
                        added_datetime: new Date(),
                        added_by_admin_id: 47913,
                    });

                    const serviceListing = service.appointment.listing_id;
                    if (serviceListing) {
                        const instructionLog = `Customer selected to ${action} these ${item.type} types. Another type will need to be installed at this listing`;
                        await queryRunner.manager.save(GroupInstruction, {
                            listing_id: serviceListing,
                            type: GroupInstructionTypes.INVENTORY,
                            created_ts: Math.floor(Date.now() / 1000),
                            created_by: 47913,
                            note: instructionLog,
                            customer_id: null,
                            sticky: 0
                        })
                    }

                    const assignedListing = item.getAssignedListing();
                    if (assignedListing) {
                        await queryRunner.manager.update(ListingHasInventoryItem, { id: assignedListing.id },
                          { end_ts: Math.floor(Date.now() / 1000) });
                    }
                }
            }
            if (updateStagingIds.length > 0) {
                await queryRunner.manager.update(
                    InventoryItemStaging,
                    { inventory_item_id: In(updateStagingIds) },
                    { stage: pendingStage }
                );
            }
            if (updateFlagIds.length > 0) {
                await queryRunner.manager.update(
                    InventoryItem,
                    { id: In(updateFlagIds) },
                    { [pendingFlag]: true, [oppositeFlag]: false }
                );
            }
            await this.noteService.createCustomerLog(customerLogs, userId, queryRunner);
            await this.noteService.createInventoryLog(inventoryLogs, userId, itemIds, queryRunner);

            await queryRunner.commitTransaction();
            return activeCount
                ? { activeCount: activeCount }
                : { message: 'Items processed successfully' };
        } catch (error) {
            console.error(error);
            await queryRunner.rollbackTransaction();
            throw new InternalServerErrorException(error);
        } finally {
            await queryRunner.release();
        }
    }
    async getActiveAppointmentCount(items: any[]): Promise<number> {
        const itemsWithActiveInstall = items.filter(item => {
            const service = item.appointment_service?.[0];
            return service?.appointmentServiceStatuses?.length > 0;
        });
        const count = itemsWithActiveInstall.length;
        return count;
    }

    //function to update item staging
    async clearItemStaging(inventoryItem: InventoryItem, queryRunner?: QueryRunner) {
        const currentStage = inventoryItem.getLatestStaging();

        if (!currentStage) {
            return;
        } else if (currentStage.stage === InventoryStagingStatuses.WAREHOUSE || currentStage.stage === InventoryStagingStatuses.STAGED) {
            //clear and log change
            await this.inventoryStagingRepo.deleteEntry(currentStage, queryRunner.manager);
            const logNote = 'Item stages cleared'
            await this.noteService.createInventoryLog(logNote, null, inventoryItem.id, queryRunner);
        } else {
            //update to removed
            await this.inventoryStagingRepo.updateEntry(currentStage, {stage: InventoryStagingStatuses.REMOVED}, queryRunner.manager)
        }
    }

    async updateLockboxCode(userId:number,inventoryId: number, newCode: string, codeType: string) {
        const customer = await this.customerRepository.getOneById(userId);
        const inventoryItem = await this.inventoryItemsRepository.getOneById(inventoryId, null, ['customer']);
        
        if (userId !== inventoryItem.owner_id && userId !== inventoryItem.customer.trans_coord) {
            throw new InternalServerErrorException('User is unauthorized to update this item')
        }

        try {
         await this.lockboxesRepository.update({ inventory_item_id: inventoryId }, { [codeType]: newCode });
         await this.noteService.createInventoryLog(`Customer ${customer.name} updated lockbox ${codeType} to ${newCode}`,userId, inventoryId, null);
         return await this.lockboxesRepository.getOne({inventory_item_id:inventoryId});
        }catch(error){
            console.log(error);
            throw new InternalServerErrorException(error);
        }

    }
}
