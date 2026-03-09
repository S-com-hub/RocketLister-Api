import { Entity, Column, PrimaryGeneratedColumn, OneToMany, JoinColumn, OneToOne  } from 'typeorm';
import { BaseEntity } from '../../../core/repository/base.entity';
import { AdminRole } from './admin-role.entity';
import {Customer}  from './customer.entity'
import { InventoryItemLocation } from 'src/modules/inventory-item/entities/inventory-item-location.entity';
import { Appointment } from 'src/modules/order/entities/appointment.entity';
import {ServiceSchedule} from "../../listing/entities/service_schedule.entity"
import { MarketingLeads } from './marketing-lead.entity';
@Entity({ name: "admin" })
export class Admin  {
    forEach(arg0: (ll: any) => void) {
      throw new Error("Method not implemented.");
    }
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    username: string;

    @Column()
    password_hash: string;

    @Column()
    is_disabled: number=0;

    @Column()
    is_deleted: number=0;

    @Column()
    name: string="";

    @Column()
    email: string;

    @Column()
    logged: number;

    @Column()
    ext: string;

    @Column()
    is_logged: number;

    @Column()
    time_access: number;

    @Column()
    office_location: number=1;

    @Column()
    group_id: number;

    @Column()
    company_id: number;

    @Column()
    on_report: number=1;

    @Column()
    reimburse: number;

    @Column()
    install_reimbursement: number;

    @Column()
    admin_group: number;

    @Column()
    personal_address:string="";

    @Column()
    personal_email: string="";

    @Column()
    personal_phone: number=0;

    @Column()
    emergency_name: string="";

    @Column()
    emergency_relation: string="";

    @Column()
    emergency_address: string="";

    @Column()
    emergency_phone: number=0;

    @Column()
    emergency_email: string="";

    @Column()
    lat: number;

    @Column()
    lng: number;

    @Column()
    billing_privileges: number;

    @Column()
    profile_image: string="";
    
    @Column('json', { nullable: true })
    assigned_departments: string[];

    @OneToMany(() => AdminRole, (adminRole) => adminRole.admin, { onDelete: "NO ACTION" , onUpdate:"NO ACTION"})
    admin_roles: AdminRole[];

    @OneToMany(() => InventoryItemLocation, (inventoryItemLocation) => inventoryItemLocation.admin, { onDelete: "CASCADE" , onUpdate:"NO ACTION"})
    inventory_item_locations: InventoryItemLocation[];

    @OneToMany(() => InventoryItemLocation, (inventoryItemLocation) => inventoryItemLocation.adminUpdated, { onDelete: "CASCADE" , onUpdate:"NO ACTION"})
    inventory_item_location_updated: InventoryItemLocation[];


    // @OneToOne(() => Appointment, (appointment) => appointment.admin, { onDelete: "NO ACTION" , onUpdate:"NO ACTION"})
    // @JoinColumn({name: "id", referencedColumnName: "assigned_admin_id"})
    // appointment: Appointment;


    @OneToOne(() => ServiceSchedule, (serviceSchedule) => serviceSchedule.admin, { onDelete: "NO ACTION" , onUpdate:"NO ACTION"})
    @JoinColumn({name: "id", referencedColumnName: "admin_id"})
    service_schedule: ServiceSchedule;

    @OneToMany(() => MarketingLeads, (marketingLeads) => marketingLeads.admin)
    marketing_lead: MarketingLeads[];
}