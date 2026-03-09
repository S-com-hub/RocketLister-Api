
import {Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn} from 'typeorm';
import {Appointment} from "./appointment.entity";

@Entity({ name: "appointment_schedule_status" })
export class AppointmentSchedule  {
    @PrimaryGeneratedColumn()
    id: number;
   
    @Column()
    created_by_admin_id: number;

  
    @Column()
    appointment_id: number;

    
    @Column()
    created_ts: number;

    @Column()
    status: string;
   
    @Column()
    note : string;

    @ManyToOne(() => Appointment, (appointment) => appointment.appointment_schedule_status, { onDelete: "NO ACTION" , onUpdate:"NO ACTION"})
    @JoinColumn({name: "appointment_id", referencedColumnName: "id"})
    appointment: Appointment;

}
