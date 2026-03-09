
import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn, OneToMany, OneToOne  } from 'typeorm';
import {AppointmentService} from "./appointment-service.entity";
import {AppointmentSchedule} from "./appointment-schedule-status.entity";
import {Admin} from"../../user/entities/admin.entity";
import {ServiceSchedule} from "../../listing/entities/service_schedule.entity"
import {Listing} from "../../listing/entities/listing.entity"
import { IsOptional } from "class-validator";
@Entity({ name: "appointment" })
export class Appointment  {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    created_ts: number;

    @Column()
    created_by_admin_id: number;

    @Column()
    listing_id: number;

    @Column()
    assigned_admin_id: number;

    @Column()
    scheduled_date: string;

    @Column()
    arrived_ts: number;

    @Column()
    completed_by_admin_id: number;

    @Column()
    completed_ts: number;

    @Column()
    cancelled_by_admin_id: number;

    @Column()
    cancelled_ts: number;

    @Column()
    scheduled_time: string;

    @Column()
    schedule_order: number;

    @Column()
    travel_time: number;

    @Column()
    arrival_time_ts: number;

    @Column()
    work_time: number;

    @Column()
    travel_distance: number;

    @Column()
    is_twilight: number;

    @Column()
    mbd_person: number;

    @Column()
    mbd_day: number;

    @Column()
    mbd_time: number;

    @Column()
    mbd_forwarded: number;

    @Column()
    mbd_email: number;

    @Column()
    mbd_chat: number;

    @Column()
    is_lunch: number;

    @Column()
    is_time_off: number;

    @Column()
    is_meeting: number;

    @Column()
    do_not_move: number;

    @Column()
    updated_ts: number;

    @Column()
    is_service_time_locked: number;

    status: string;

    @OneToMany(() => AppointmentService, (appointmentService) => appointmentService.appointment, { onDelete: "NO ACTION" , onUpdate:"NO ACTION"})
    @JoinColumn({name: "id", referencedColumnName: "appointment_id"})
    appointment_services: AppointmentService[];

    @OneToMany(() => AppointmentSchedule, (appointmentService) => appointmentService.appointment, { onDelete: "NO ACTION" , onUpdate:"NO ACTION"})
    @JoinColumn({name: "id", referencedColumnName: "appointment_id"})
    appointment_schedule_status: AppointmentSchedule[];
  

    // @OneToOne(() => Admin, (admin) => admin.appointment, { onDelete: "NO ACTION" , onUpdate:"NO ACTION"})
    // admin: Admin[];
     

    @ManyToOne(() => Listing, (listing) => listing.appointments)
    @JoinColumn({name: "listing_id", referencedColumnName: "id"})
    listing: Listing;


    @OneToOne(() => ServiceSchedule, (serviceSchedule) => serviceSchedule.appointment, { onDelete: "NO ACTION" , onUpdate:"NO ACTION"})
    service_schedule: ServiceSchedule[];

    getLatestStatus?() {
        let sorted = this.appointment_schedule_status?.sort((a,b) => b.id - a.id)
        return sorted[0]?.status || null;
    }
}