
import { Customer } from 'src/modules/user/entities/customer.entity';
import { Entity, Column, PrimaryGeneratedColumn,  ManyToOne, JoinColumn  } from 'typeorm';
import { Market } from './markets.entity';
import { PricingZipCode } from './pricing-zip-code.entity';

@Entity({ name: "customer_has_pricing_zipcode" })
export class CustomerHasPricingZipCode  {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    customer_id: number;

    @Column()
    pricing_zipcode_id: number;

    @Column()
    price: number;

    @ManyToOne(() => Customer, (customer) => customer.pricing_zip_code, { onDelete: "NO ACTION" , onUpdate:"NO ACTION"})
    @JoinColumn({ name: "customer_id", referencedColumnName: "id" })
    customer: Customer;
    
    @ManyToOne(() => PricingZipCode, (pricingZipCode) => pricingZipCode.pricing_zip_code_customer, { onDelete: "NO ACTION" , onUpdate:"NO ACTION"})
    @JoinColumn({ name: "pricing_zipcode_id", referencedColumnName: "id" })
    pricing_zip_code: PricingZipCode;
    
}