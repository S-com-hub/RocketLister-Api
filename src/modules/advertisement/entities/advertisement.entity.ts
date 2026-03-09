import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class Advertisement  {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ nullable: true, default: true })
  image_url: string;

  @Column()
  title: string;

  @Column({ nullable: true, default: true })
  description: string;

  @Column()
  start_date: Date;

  @Column()
  end_date: Date;

  @Column({ nullable: true })
  discounted_price: number;

  @Column({ nullable: true })
  price: number;

  @Column({ nullable: true })
  badge: string;

  @Column({ nullable: true })
  status: number;
}
