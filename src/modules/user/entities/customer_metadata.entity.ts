import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { Customer } from "./customer.entity";

@Entity({name: 'customer_metadata'})
export class CustomerMetadata {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Customer, (customer) => customer.metadata, {onDelete: 'CASCADE'})
  @JoinColumn({name: 'customer_id', referencedColumnName: 'id'})
  customer: Customer;

  @Column()
  tag: string;

  @Column()
  value: string;
}