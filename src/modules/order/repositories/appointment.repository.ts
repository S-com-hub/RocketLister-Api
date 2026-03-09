import { Repository, EntityRepository } from "typeorm";
import { BaseRepository } from 'src/core/repository';
import { Injectable, InternalServerErrorException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Order } from "../entities/order.entity";
import { IOrderRepository } from "../interface/order-repository.interface";
import { CartItem } from "../entities/cart.entity";
import { ICartItemRepository } from "../interface/cart-item.repository.interface";
import { Appointment } from "../entities/appointment.entity";

@Injectable()
export class AppointmentsRepository extends BaseRepository<Appointment> {

  constructor(@InjectRepository(Appointment) private readonly appointmentRepository: Repository<Appointment>) {
    super(appointmentRepository);
  }

  getDefaultRelations() {
    return [
      'appointment_services', 'appointment_services.appointmentServiceStatuses',
      'appointment_services.product', 'appointment_services.inventoryItem'
    ];
  }

  async updateAllAppt(id, apptUpdateData) {
    try {
      const findAppt = await this.repository.findOne({
        where: {
          id: id.id,
          completed_ts: null,
        },
      });
      
      if (findAppt) {
        return await this.repository.update(findAppt.id, apptUpdateData)
      }
    } catch (error) {
      throw new InternalServerErrorException(error.message);

    }
  }

  async getAppointment(filters: any) {
    let query = this.repository.createQueryBuilder('appointment')
        .leftJoin('appointment.listing', 'listing');

    if (filters.id) {
      query.andWhere("appointment.id = :id", {id: filters.id});
      return query.getOne();
    }

    if (filters.parent_listing) {
      query.andWhere("listing.original_order = :parentOrder", {parentOrder: filters.parent_listing});
    }

    if (filters.scheduled_date) {
      query.andWhere("scheduled_date = :date", {date: filters.scheduled_date});
    }

    if (filters.is_active) {
      query.andWhere("appointment.cancelled_ts is null")
          .andWhere("appointment.completed_ts is null");
    }

    const results = await query.getMany();
    if (results.length == 1) {
      return results[0];
    } else {
      return results;
    }
  }
}