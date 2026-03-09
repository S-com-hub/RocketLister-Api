import { EntityManager, QueryRunner, Repository } from "typeorm";
import { BaseRepository } from 'src/core/repository';
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { AppointmentSchedule } from "../entities/appointment-schedule-status.entity";
import { Appointment } from "../entities/appointment.entity";
import { AppointmentScheduleStatuses } from "../enums/appointment-schedule-statuses";
import configuration from "../../../core/config/configuration";

@Injectable()
export class AppointmentScheduleRepository extends BaseRepository<AppointmentSchedule> {

  constructor(@InjectRepository(AppointmentSchedule) private readonly appointmentScheduleRepository: Repository<AppointmentSchedule>) {
    super(appointmentScheduleRepository);
  }

  private getRepo(manager?: EntityManager) {
    return manager ? manager.getRepository(AppointmentSchedule) : this.appointmentScheduleRepository;
  }
  
  async getScheduleStatus(appointmentId: number) {
    const query = this.appointmentScheduleRepository.createQueryBuilder('scheduleStatus')
      .where('scheduleStatus.id = (SELECT s.id FROM appointment_schedule_status s WHERE s.appointment_id = :appointmentId ORDER BY s.created_ts DESC LIMIT 1)', { appointmentId });

    const result = await query.getOne();
    return result?.status ;
  }

  async getScheduleStatusFull(scheduleStatus: AppointmentSchedule, queryRunner: QueryRunner|null = null) {
    if (queryRunner) {
      return queryRunner.manager.findOne(AppointmentSchedule, {where:{ id: scheduleStatus?.id },
        relations: [
          'appointment','appointment.listing','appointment.listing.customer',
          'appointment.listing.serviceRegion', 'appointment.listing.package'
        ]
      });
    }

    return await this.appointmentScheduleRepository.findOne({where: {id: scheduleStatus.id},
      relations: [
        'appointment','appointment.listing','appointment.listing.customer',
        'appointment.listing.serviceRegion', 'appointment.listing.package'
      ]
    });
  }

  async createScheduleStatus(
    appointment: Appointment,
    queryRunner: QueryRunner|null = null,
    note: string = '',
    status: AppointmentScheduleStatuses = AppointmentScheduleStatuses.NEEDS_SCHEDULED,
  ) {
    const systemId = configuration().app.systemId as number;
    const newStatus = this.getRepo(queryRunner?.manager).create({
      appointment_id: appointment.id,
      created_by_admin_id: systemId,
      created_ts: Math.floor(Date.now()/1000),
      status,
      note
    })

    await this.getRepo(queryRunner?.manager).save(newStatus);
    return newStatus;
  }

}