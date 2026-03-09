import { Repository, EntityRepository } from "typeorm";
import { BaseRepository } from 'src/core/repository';
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { AppointmentInventoryItem } from "../entities/appointment-inventory-item.entity";

@Injectable()
export class AppointmentInventoryItemsRepository extends BaseRepository<AppointmentInventoryItem> {

  constructor(@InjectRepository(AppointmentInventoryItem) private readonly appointmentInventoryItemRepository: Repository<AppointmentInventoryItem>) {
    super(appointmentInventoryItemRepository);
  }


}