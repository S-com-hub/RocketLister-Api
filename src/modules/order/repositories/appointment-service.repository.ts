import { Brackets, Repository } from "typeorm";
import {BaseRepository} from 'src/core/repository';
import {Injectable} from "@nestjs/common";
import {InjectRepository} from "@nestjs/typeorm";
import {AppointmentService} from "../entities/appointment-service.entity";

@Injectable()
export class AppointmentServicesRepository extends BaseRepository<AppointmentService> {

    constructor(@InjectRepository(AppointmentService) private readonly appointmentServiceRepository: Repository<AppointmentService>) {
        super(appointmentServiceRepository);
    }

    async getInventoryItemAppointmentData(inventoryItemId: any, listingIds: any[]) {
        const maxId = await this.appointmentServiceRepository
            .createQueryBuilder('appointment_service')
            .leftJoin('appointment', 'appointment', 'appointment.id = appointment_service.appointment_id')
            .select('MAX(appointment_service.id)', 'maxId')
            .where('appointment_service.inventory_item_id = :inventoryItemId', {inventoryItemId})
            .andWhere('appointment_service.removed_ts IS NULL')
            .andWhere('appointment.listing_id IN (:...listingIds)', {listingIds})
            .getRawOne()
        ;

        if (maxId.maxId) {
            return await this.appointmentServiceRepository
                .createQueryBuilder('appointment_service')
                .leftJoin('appointment', 'appointment', 'appointment.id = appointment_service.appointment_id')
                .where('appointment_service.id = :id', {id: maxId.maxId})
                .getOne()
                ;
        }

        return null;
    }

    async getInventoryAppointments(listingIds: any[]) {
        const data = await this.appointmentServiceRepository.createQueryBuilder('service')
          .leftJoinAndSelect('service.appointment', 'appointment')
          .leftJoinAndSelect('service.inventoryItem', 'inventoryItem')
          .leftJoinAndSelect('inventoryItem.inventory_item_has_photo', 'inventory_item_has_photo')
          .leftJoinAndSelect('inventoryItem.rider', 'rider')
          .leftJoinAndSelect('rider.rider_type', 'rider_type')
          .leftJoinAndSelect('inventoryItem.post', 'post')
          .leftJoinAndSelect('post.post_type', 'post_type')
          .leftJoinAndSelect('inventoryItem.sign', 'sign')
          .leftJoinAndSelect('sign.sign_type', 'sign_type')
          .leftJoinAndSelect('inventoryItem.lockbox', 'lockbox')
          .leftJoinAndSelect('inventoryItem.windchain', 'windchain')
          .leftJoinAndSelect('inventoryItem.flyertube', 'flyertube')
          .leftJoinAndSelect('inventoryItem.flyerbox', 'flyerbox')
          .leftJoinAndSelect('inventoryItem.listing_has_inventory_item', 'listing_has_inventory_item')
          .leftJoin('inventoryItem.inventory_item_location', 'inventory_item_location', 'inventory_item_location.end_ts IS NULL')
          .leftJoinAndSelect('service.appointmentServiceStatuses', 'status', 'status.end_datetime is null')
            .leftJoinAndSelect('service.product', 'product')
            .leftJoinAndSelect('product.product_type', 'product_type')
          .where('appointment.listing_id IN (:...listingIds)', { listingIds })
          .andWhere("status.status <> 'removed'")
          .andWhere(
            new Brackets(qb => {
                qb.where('service.service_type IN (:...types)', {
                    types: [
                        'installation', 'removal',
                        'sign_install', 'rider_install', 'lockbox_install',
                        'sign_removal', 'rider_removal', 'lockbox_removal'
                    ]
                }).orWhere('product_type.name IN (:...productTypes)', { productTypes: ['Installation', 'Removal'] });
            }),
          )
          .andWhere('inventory_item_location.listing_id is not null')
          .orderBy('service.id', 'DESC')
          .getMany()
        ;

        return data;
    }
}