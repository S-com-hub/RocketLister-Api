
import { ContactBrokerageEmail } from 'src/modules/contact/entities/en-brokerage-email.entity';
import { DiscountCode } from 'src/modules/discount/entities/discount-code.entity';
import { Package } from 'src/modules/package/entities/package.entity';
import { BrokerageHasPricingZipCode } from 'src/modules/product/entities/pricing-zipcode-has-brokerage.entity';
import { Entity, Column, PrimaryGeneratedColumn, OneToMany, JoinTable, ManyToMany  } from 'typeorm';
import { BaseEntity } from '../../../core/repository/base.entity';
import {Customer}  from './customer.entity'

@Entity({ name: "brokerage" })
export class Brokerage extends BaseEntity {
    @Column()
    name: string;

    @Column()
    city: string;

    @Column()
    state: string;

    @Column()
    phone: string="";

    @Column()
    address: string="";

    @Column()
    market_id: number;

    @Column()
    email: string="";

    @Column()
    zipcode: string="";

    @Column()
    icon: string="";

    @Column()
    is_deleted: number=0;

    @ManyToMany(() => Customer, (customer) => customer.brokerages, { onDelete: "NO ACTION" , onUpdate:"NO ACTION"})
    customers: Customer[];
    
    @OneToMany(() => DiscountCode, (discount) => discount.brokerage, { onDelete: "CASCADE" })
    discount: DiscountCode[];

    @ManyToMany(() => Package, (packages) => packages.brokerages, { onDelete: "CASCADE" })
    @JoinTable({ name: "brokerage_has_package" ,
    joinColumns: [
      { name: 'brokerage_id' }
    ],
    inverseJoinColumns: [
      { name: 'package_id' }
    ]})
    packages: Package[];


    @OneToMany(() => BrokerageHasPricingZipCode, (brokerageHasPricingZipCode) => brokerageHasPricingZipCode.brokerage)
    pricing_zip_code: BrokerageHasPricingZipCode[];

    @OneToMany(() => ContactBrokerageEmail, (contactBrokerageEmail) => contactBrokerageEmail.brokerage)
    contactBrokerageEmail: ContactBrokerageEmail[];
    
}