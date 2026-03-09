
import { Entity, Column, PrimaryGeneratedColumn,  ManyToOne, JoinColumn, OneToMany  } from 'typeorm';
import { Market } from './markets.entity';
import { CustomerHasPricingZipCode } from './pricing-zip-code-has-customer.entity';
import { BrokerageHasPricingZipCode } from './pricing-zipcode-has-brokerage.entity';

@Entity({ name: "pricing_zip_code" })
export class PricingZipCode  {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    zip_code: number;

    @Column()
    price_modifier: number;

    @Column()
    is_override: number;

    @Column()
    notes: string;

    @Column()
    market_id: number;

    @Column()
    is_invalid: number;

    @ManyToOne(() => Market, (market) => market.zip_code, { onDelete: "NO ACTION" , onUpdate:"NO ACTION"})
    @JoinColumn({ name: "market_id", referencedColumnName: "id" })
    markets: Market;

    @OneToMany(() => BrokerageHasPricingZipCode, (brokerageHasPricingZipCode) => brokerageHasPricingZipCode.pricing_zip_code)
    pricing_zip_code_brokerage: BrokerageHasPricingZipCode[];

    @OneToMany(() => CustomerHasPricingZipCode, (customerHasPricingZipCode) => customerHasPricingZipCode.pricing_zip_code)
    pricing_zip_code_customer: CustomerHasPricingZipCode[];
    
}