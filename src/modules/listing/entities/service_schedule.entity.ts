import { Appointment } from "src/modules/order/entities/appointment.entity";
import {
    Column,
    Entity,
    JoinColumn,
    OneToOne,
    PrimaryGeneratedColumn
  } from "typeorm";
  import {Admin} from "../../user/entities/admin.entity"
  @Entity({ name: "service_schedule" })
  export class ServiceSchedule {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    service_region_id: number;

    @Column()
    date: Date;
  
    @Column()
    admin_id: number;
  
    @Column()
    office_arrival: string;

    @Column()
    start_time: string;

    @Column()
    scheduling_note: string;

    @Column()
    audited_by_id: number;

    @Column()
    is_audited: number;

    @Column()
    has_lunch: number;

    @Column()
    has_time_off: number;

    @Column()
    start_availability: string;

    @Column()
    end_availability: string;

    @Column()
    has_meeting: number;

    @Column()
    return_trip_time: string;

    @Column()
    return_trip_mileage: string;

    @Column()
    return_trip_from_gps: string;

    @OneToOne(() => Appointment, (appointment) => appointment.service_schedule, { onDelete: "NO ACTION" , onUpdate:"NO ACTION"})
    @JoinColumn({name: "date", referencedColumnName: "scheduled_date"})
    appointment: Appointment;
    
    @OneToOne(() => Admin, (admin) => admin.service_schedule, )
    admin: Admin[];



  }