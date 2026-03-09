
import {Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn, OneToMany} from 'typeorm';
import {InventoryItem} from "../../inventory-item/entities/inventory-item.entity";
import {Appointment} from "./appointment.entity";
import { Product } from 'src/modules/product/entities/product.entity';
import { AppointmentServiceStatus } from './appointment-service-status.entity';

@Entity({ name: "appointment_service" })
export class AppointmentService  {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    appointment_id: number;

    @Column({nullable:true})
    service_type: string|null;

    @Column()
    added_by_admin_id: number;

    @Column()
    removed_by_admin_id: number;

    @Column()
    added_ts: number;

    @Column()
    completed_by_admin_id: number;

    @Column()
    removed_ts: number;

    @Column()
    completed_ts: number;

    @Column({ nullable: true })
    inventory_item_id: number;

    @Column()
    instructions: string;

    @Column({nullable:true})
    service_time: number|null;

    @Column({nullable:true})
    original_service_time: number|null;

    @Column({nullable:true})
    product_id: number|null;

    @Column({ nullable: true })
    incomplete_ts: number;

    @Column({ nullable: true })
    resolved_ts: number;

    @Column({ nullable: true })
    incomplete_note: string;

    @ManyToOne(() => InventoryItem,
      (inventoryItem) => inventoryItem.appointment_service,
      { onDelete: "NO ACTION" , onUpdate:"NO ACTION"})
    @JoinColumn({name: "inventory_item_id", referencedColumnName: "id"})
    inventoryItem: InventoryItem;

    @ManyToOne(() => Appointment, (appointment) => appointment.appointment_services, { onDelete: "NO ACTION" , onUpdate:"NO ACTION"})
    @JoinColumn({name: "appointment_id", referencedColumnName: "id"})
    appointment: Appointment;

    @ManyToOne(() => Product, (product) => product.appointment_service, { onDelete: "NO ACTION" , onUpdate:"NO ACTION"})
    @JoinColumn({name: "product_id", referencedColumnName: "id"})
    product: Product;

    @OneToMany(() => AppointmentServiceStatus, (appointmentServiceStatus) => appointmentServiceStatus.appointmentService, { onDelete: "NO ACTION" , onUpdate:"NO ACTION"})
    appointmentServiceStatuses: AppointmentServiceStatus[];

    getStatus() {
      const statuses = this.appointmentServiceStatuses;
      if (!statuses) return null;

      const sorted = statuses.sort((a, b) => b.id - a.id);
      return sorted[0];
    }


}
