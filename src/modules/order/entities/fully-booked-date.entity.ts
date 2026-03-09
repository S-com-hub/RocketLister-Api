import {Column, Entity, PrimaryGeneratedColumn} from "typeorm";

@Entity({name: 'fully_booked_date'})
export class FullyBookedDate {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  created_by_id: number;

  @Column()
  date: string;

  @Column()
  markets: string;

  @Column()
  is_deleted: number;
}