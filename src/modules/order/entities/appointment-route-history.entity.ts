import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity({ name: 'en_appointment_route_history' })
export class AppointmentRouteHistory {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ type: 'int', nullable: false })
    appointment_id: number;

    @Column({ type: 'date', nullable: false })
    new_schedule_date: string;

    @Column({ type: 'time', nullable: true })
    new_schedule_time: string | null;

    @Column({ type: 'date', nullable: true })
    previous_schedule_date: string | null;

    @Column({ type: 'time', nullable: true })
    previous_schedule_time: string | null;

    @Column({ type: 'int', nullable: true })
    service_region_id: number | null;

    @Column({ type: 'int', nullable: true })
    updated_by_id: number | null;

    @Column({ type: 'varchar', length: 30, nullable: true })
    updated_by: string | null;

    @CreateDateColumn({ type: 'datetime', name: 'created_at', nullable: true, })
    created_at: Date;

}