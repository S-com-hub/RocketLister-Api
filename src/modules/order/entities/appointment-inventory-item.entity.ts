
import { Entity, PrimaryColumn  } from 'typeorm';

@Entity({ name: "appointment_inventory_item" })
export class AppointmentInventoryItem  {
    @PrimaryColumn()
    appointment_service_id: number;

    @PrimaryColumn()
    inventory_item_id: number;

}