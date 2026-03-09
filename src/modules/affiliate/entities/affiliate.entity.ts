import { Entity, Column, PrimaryGeneratedColumn, OneToOne, ManyToOne, OneToMany, JoinColumn, CreateDateColumn, UpdateDateColumn, DeleteDateColumn, Index } from "typeorm"
import { Customer }  from '../../user/entities/customer.entity'
import { AffiliateType } from "../../../enums/affiliate-type.enum";
import { AffiliateStatus } from "../../../enums/affiliate-status.enum";
import { AffiliateTier } from "../../../enums/affiliate-tier.enum";
import { Market } from "../../product/entities/markets.entity";
import { Brokerage } from "../../user/entities/brokerage.entity";
import { TitleCompany } from "../../user/entities/title-company.entity";
import { Delete } from "@nestjs/common";
import { AffiliateDTO } from "../dto/affiliate.dto";

@Entity({ name: "en_affiliate" })
export class Affiliate {
    @PrimaryGeneratedColumn()
    id: number;

    @CreateDateColumn({ name: "created_at" })
    created_at: Date=new Date();

    @UpdateDateColumn({ name: "updated_at" })
    updated_at: Date;

    @DeleteDateColumn({ name: "deleted_at" })
    deleted_at: Date;

    @Column({ nullable: true, default: true })
    name: string;

    @Column({ nullable: true, default: true })
    first_name: string;

    @Column({ nullable: true, default: true })
    last_name: string;

    @Column({ nullable: true, default: true })
    password_hash: string;

    @Column({ nullable: false, default: false })
    is_login_enabled: boolean;

    @Column({ nullable: true, default: true })
    email: string;

    @Column({ type: 'bigint', nullable: true, default: true })
    phone: string;

    @ManyToOne(() => Market, (market) => market.id, { onDelete: "NO ACTION" , onUpdate:"NO ACTION", eager: true})
    @JoinColumn({ name: "market_id", referencedColumnName: "id" })
    market: Market;

    @ManyToOne(() => Customer, (customer) => customer.id, { onDelete: "NO ACTION" , onUpdate:"NO ACTION", eager: true})
    @JoinColumn({ name: "customer_id", referencedColumnName: "id" })
    customer: Customer;

    @ManyToOne(() => Brokerage, (brokerage) => brokerage.id, { onDelete: "NO ACTION" , onUpdate:"NO ACTION", eager: true})
    @JoinColumn({ name: "brokerage_id", referencedColumnName: "id" })
    brokerage: Brokerage;

    @ManyToOne(() => TitleCompany, (title_company) => title_company.id, { onDelete: "NO ACTION" , onUpdate:"NO ACTION", eager: true})
    @JoinColumn({ name: "title_company_id", referencedColumnName: "id" })
    title_company: TitleCompany;
    
    @Column({
        type: "enum",
        enum: AffiliateType,
        default: AffiliateType.other,
    })
    affiliate_type: AffiliateType;

    @Column({
        type: "enum",
        enum: AffiliateStatus,
        default: AffiliateStatus.inactive,
    })
    affiliate_status: AffiliateStatus;

    @Column({
        type: "enum",
        enum: AffiliateTier,
        default: AffiliateTier.normal,
    })
    affiliate_tier: AffiliateTier;

    @Index()
    @Column({ type: "varchar", length: 255, nullable: true, default: true })
    affiliate_link: string;

    @Column()
    referral_count: number = 0;

    @Column()
    order_count: number = 0;

    @Column()
    credits_earned: number = 0;

    @Column()
    credits_used: number = 0;

    @Column()
    credits_pending: number = 0;

    @Column()
    credit_balance: number = 0;

    @Column()
    credit_cap: number = 0;
    
    @Column()
    total_order_value: number = 0;

    toDTO(): AffiliateDTO {
        const affiliateDTO: AffiliateDTO = new AffiliateDTO();
        affiliateDTO.id = this.id;
        affiliateDTO.name = this.name;
        affiliateDTO.first_name = this.first_name;
        affiliateDTO.last_name = this.last_name;
        affiliateDTO.email = this.email;
        affiliateDTO.phone = this.phone;
        affiliateDTO.affiliate_type = this.affiliate_type;
        affiliateDTO.affiliate_status = this.affiliate_status;
        affiliateDTO.affiliate_tier = this.affiliate_tier;
        affiliateDTO.affiliate_link = this.affiliate_link;
        affiliateDTO.credit_cap = this.credit_cap;
        return affiliateDTO;
    }
}
