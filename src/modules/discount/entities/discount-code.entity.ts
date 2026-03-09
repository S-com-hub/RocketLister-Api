
import { PackageHasProductVariantDiscount } from 'src/modules/package/entities/package_has_product_varient_discount.entity';
import { Market } from 'src/modules/product/entities/markets.entity';
import { ProductVariantHasDiscount } from 'src/modules/product/entities/product-variant-has-discount.entity';
import { Brokerage } from 'src/modules/user/entities/brokerage.entity';
import { TitleCompany } from 'src/modules/user/entities/title-company.entity';
import { Entity, Column, PrimaryGeneratedColumn, OneToMany, ManyToMany, JoinTable, ManyToOne, JoinColumn  } from 'typeorm';
import { BaseEntity } from '../../../core/repository/base.entity';
import {Customer}  from '../../user/entities/customer.entity'

@Entity({ name: "discount_code" })
export class DiscountCode  {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    admin_id: number;

    @Column()
    amount: number;

    @Column()
    code: string;

    @Column()
    expire_ts: number;

    @Column()
    status: string;

    @Column()
    created_ts: number;

    @Column()
    customer_id: number;

    @Column()
    brokerage_id: number;

    @Column()
    title_company_id: number;

    @Column()
    recurrent: number;

    @Column()
    is_common:number;

    @Column()
    is_deleted:number;

    @Column()
    market_id:number;

    @Column()
    has_invoice_discount:number;

    @Column()
    invoice_discount_amount:number;

    @ManyToOne(() => Brokerage, (brokerage) => brokerage.discount, { onDelete: "NO ACTION" , onUpdate:"NO ACTION"})
    @JoinColumn({ name: "brokerage_id", referencedColumnName: "id" })
    brokerage: Brokerage;


    @ManyToOne(() => Customer, (customer) => customer.discount, { onDelete: "NO ACTION" , onUpdate:"NO ACTION"})
    @JoinColumn({ name: "customer_id", referencedColumnName: "id" })
    customer: Customer;


    @ManyToOne(() => TitleCompany, (titleCompany) => titleCompany.discount, { onDelete: "NO ACTION" , onUpdate:"NO ACTION"})
    @JoinColumn({ name: "title_company_id", referencedColumnName: "id" })
    titleCompany: TitleCompany;

    @OneToMany(() => ProductVariantHasDiscount, (productVariantHasDiscount) => productVariantHasDiscount.discount)
    product_variant_discount: ProductVariantHasDiscount[];

    @OneToMany(() => PackageHasProductVariantDiscount, (productVariantHasDiscount) => productVariantHasDiscount.discount)
    package_product_variant_discount: PackageHasProductVariantDiscount[];

}
