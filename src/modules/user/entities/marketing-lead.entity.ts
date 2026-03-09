import {Entity, Column, PrimaryGeneratedColumn, OneToMany, OneToOne, JoinColumn, ManyToOne} from 'typeorm';
import { Customer } from './customer.entity';
import { Admin } from './admin.entity';

@Entity({ name: "marketing_lead" })
export class MarketingLeads {
    @PrimaryGeneratedColumn()
    id: number;
   
    @Column({ nullable: true})
    sales_rep_id:number;

    @Column()
    customer_id: number;

    @Column()
    status: string;

    @Column()
    market_id: number;

    @Column()
    first_name: string;

    @Column()
    last_name: string;

    @Column({ type: 'datetime' })
    added_ts: Date;

    @Column()
    email: string;

    @Column()
    mobile: string ;

    @Column()
    referral_source:string;

    @Column({nullable:true})
    referral_source_name:string;

    @OneToOne(() => Customer, (customer) => customer.marketingLeads)
    @JoinColumn({ name: "customer_id", referencedColumnName: "id" })
    customer: Customer;

    @ManyToOne(() => Admin, (admin) => admin.marketing_lead)
    @JoinColumn({ name: "sales_rep_id", referencedColumnName: "id" })
    admin: Admin; 

}
