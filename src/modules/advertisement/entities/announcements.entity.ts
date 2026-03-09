import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity("announcements")
export class Announcement {

  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  admin_id: number;

  @Column()
  group_id: number;

  @Column()
  submitted_ts: string;

  @Column()
  type: string;

  @Column()
  message: string;

  @Column()
  activates_ts: string;

  @Column()
  expires_ts: string;

  @Column()
  is_inactive: number;

  @Column()
  title: string;

  @Column()
  for_customer: number;

  @Column()
  all_emp: number;
}
