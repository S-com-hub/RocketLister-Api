
import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm';
import { AppointmentService } from './appointment-service.entity';


@Entity({ name: "appointment_service_status" })
export class AppointmentServiceStatus {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    added_by_admin_id: number;


    @Column({ type: 'datetime', })
    added_datetime: Date;


    @Column()
    appointment_service_id: number;

    @Column({ type: 'datetime', nullable: true })
    end_datetime: Date;

    @Column()
    is_problem: number;

    @Column({ nullable: true })
    note: string;

    @Column()
    status: string;

    @Column({ nullable: true })
    problem_handled_by_admin_id: number;

    @Column({ type: 'datetime', nullable: true })
    problem_handled_datetime: Date;

    @ManyToOne(() => AppointmentService, (appointmentService) => appointmentService.appointmentServiceStatuses, { onDelete: "NO ACTION", onUpdate: "NO ACTION" })
    @JoinColumn({ name: "appointment_service_id", referencedColumnName: "id" })
    appointmentService: AppointmentService;

}
