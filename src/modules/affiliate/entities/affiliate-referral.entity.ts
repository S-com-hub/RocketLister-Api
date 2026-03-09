import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, DeleteDateColumn } from 'typeorm';
import { Affiliate } from './affiliate.entity';
import { Customer } from '../../user/entities/customer.entity';
import { ReferralStatus } from '../../../enums/referral-status.enum';
import { ReferralMilestone } from '../../../enums/referral-milestone.enum';

@Entity({ name: 'en_affiliate_referral' })
export class AffiliateReferral {
    @PrimaryGeneratedColumn()
    id: number;

    @CreateDateColumn({ name: 'created_at' })
    created_at: Date = new Date();

    @UpdateDateColumn({ name: 'updated_at' })
    updated_at: Date;

    @DeleteDateColumn({ name: 'deleted_at' })
    deleted_at: Date = null;

    @Column({ type: 'datetime', nullable: true, default: true })
    registered_date: Date = null;

    @Column({ type: 'datetime', nullable: true, default: true })
    first_order_date: Date = null;

    @Column({ type: 'datetime', nullable: true, default: true })
    last_order_date: Date = null;

    @Column({ nullable: false, default: true })
    order_count: number = 0;

    @Column({ nullable: false, default: true })
    credits_earned: number = 0;

    @Column({ nullable: false, default: true })
    credits_pending: number = 0;

    @Column({ nullable: false, default: true })
    total_order_value: number = 0;

    @Column({
        type: 'enum',
        enum: ReferralStatus,
        default: ReferralStatus.new,
    })
    referral_status: ReferralStatus;

    @Column({
        type: 'enum',
        enum: ReferralMilestone,
        default: ReferralMilestone.new,
    })
    referral_milestone: ReferralMilestone;

    @ManyToOne(() => Affiliate, (affiliate) => affiliate.id, { onDelete: 'CASCADE', onUpdate: 'NO ACTION' })
    @JoinColumn({ name: 'affiliate_id' })
    affiliate: Affiliate;

    @ManyToOne(() => Customer, (customer) => customer.id, { onDelete: 'NO ACTION', onUpdate: 'NO ACTION' })
    @JoinColumn({ name: 'customer_id'})
    customer: Customer;
}