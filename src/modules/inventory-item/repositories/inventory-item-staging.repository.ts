import {Injectable} from "@nestjs/common";
import {BaseRepository} from "../../../core/repository";
import {InventoryItemStaging} from "../entities/inventory-item-staging.entity";
import {InjectRepository} from "@nestjs/typeorm";
import {EntityManager, QueryRunner, Repository} from "typeorm";
import { QueryDeepPartialEntity } from "typeorm/query-builder/QueryPartialEntity";

@Injectable()
export class InventoryItemStagingRepository extends BaseRepository<InventoryItemStaging> {
    constructor(@InjectRepository(InventoryItemStaging) private readonly inventoryItemStagingRepository: Repository<InventoryItemStaging>) {
        super(inventoryItemStagingRepository);
    }

    private getRepo(manager?: EntityManager) {
        return manager ? manager.getRepository(InventoryItemStaging) : this.inventoryItemStagingRepository;
    }

    async clearStaging(inventoryItemId: number,queryRunner: QueryRunner=null) {
        if(queryRunner){
            await queryRunner.manager.update(InventoryItemStaging, {inventory_item_id: inventoryItemId}, {is_deleted: true});
        }else{
          await this.inventoryItemStagingRepository.update({inventory_item_id: inventoryItemId}, {is_deleted: true});
        }
    }

    async updateStagingTransactional(inventoryItemId: number, stagingStatus: string, queryRunner: QueryRunner) {
        //update stage where item id
        let status = await this.inventoryItemStagingRepository.findOne({
            where: {
                inventory_item_id: inventoryItemId,
                is_deleted: false
            }
        });

        if (status) {
            await queryRunner.manager.update(InventoryItemStaging, {
                inventory_item_id: inventoryItemId,
                is_deleted: false
            }, {stage: stagingStatus});
        } else {
            await queryRunner.manager.save(InventoryItemStaging, {
                inventory_item_id: inventoryItemId,
                is_deleted: false,
                stage: stagingStatus
            })
        }
    }

    async deleteEntry(stagingEntry: InventoryItemStaging, manager?:EntityManager) {
        return this.getRepo(manager).delete({id: stagingEntry.id});
    }

    async updateEntry(
      stagingEntry: InventoryItemStaging,partialEntity: QueryDeepPartialEntity<InventoryItemStaging>,
      manager?:EntityManager
    ) {
        return this.getRepo(manager).update({id: stagingEntry.id}, partialEntity);
    }
}