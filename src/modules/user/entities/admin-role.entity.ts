import { Entity, Column, PrimaryGeneratedColumn, OneToMany, ManyToOne, JoinColumn, PrimaryColumn  } from 'typeorm';
import { BaseEntity } from '../../../core/repository/base.entity';
import { Admin } from './admin.entity';
import {Customer}  from './customer.entity'

@Entity({ name: "admin_role" })
export class AdminRole  {

    @PrimaryColumn()
    admin_id: number;

    @PrimaryColumn()
    role: string;

    @ManyToOne(() => Admin, (admin) => admin.admin_roles, { onDelete: "NO ACTION" , onUpdate:"NO ACTION"})
    @JoinColumn({ name: "admin_id", referencedColumnName: "id" })
    admin: Admin;
}