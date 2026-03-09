
import { Brokerage } from 'src/modules/user/entities/brokerage.entity';
import { Customer } from 'src/modules/user/entities/customer.entity';
import { Entity, Column, PrimaryGeneratedColumn,  ManyToOne, JoinColumn  } from 'typeorm';
import { Market } from './markets.entity';
import { PricingZipCode } from './pricing-zip-code.entity';

@Entity({ name: "brokerage_has_pricing_zipcode" })
export class BrokerageHasPricingZipCode  {

    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    brokerage_id: number;

    @Column()
    pricing_zipcode_id: number;

    @Column()
    price: number;

    @ManyToOne(() => Brokerage, (brokerage) => brokerage.pricing_zip_code, { onDelete: "NO ACTION" , onUpdate:"NO ACTION"})
    @JoinColumn({ name: "brokerage_id", referencedColumnName: "id" })
    brokerage: Brokerage;
    
    @ManyToOne(() => PricingZipCode, (pricingZipCode) => pricingZipCode.pricing_zip_code_brokerage, { onDelete: "NO ACTION" , onUpdate:"NO ACTION"})
    @JoinColumn({ name: "pricing_zipcode_id", referencedColumnName: "id" })
    pricing_zip_code: PricingZipCode;


    
}