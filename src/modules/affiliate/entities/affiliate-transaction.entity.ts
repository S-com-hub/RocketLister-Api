import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn, DeleteDateColumn } from 'typeorm';
import { AffiliateReferral } from './affiliate-referral.entity';
import { Affiliate } from './affiliate.entity';
import { Listing } from '../../listing/entities/listing.entity';
import { AffiliateTransactionType } from '../../../enums/affiliate-transaction-type.enum';
import { AffiliateTransactionStatus } from '../../../enums/affiliate-transaction-status.enum';
import { Delete } from '@nestjs/common';

@Entity({ name: 'en_affiliate_transaction' })
export class AffiliateTransaction {
    @PrimaryGeneratedColumn()
    id: number;

    @CreateDateColumn({ name: 'created_at' })
    created_at: Date = new Date();

    @Column({
        type: 'enum',
        enum: AffiliateTransactionType,
        default: AffiliateTransactionType.unknown,
    })
    transaction_type: AffiliateTransactionType;

    @ManyToOne(() => Affiliate, (affiliate) => affiliate.id, { onDelete: 'NO ACTION', onUpdate: 'NO ACTION' })
    @JoinColumn({ name: 'affiliate_id' })
    affiliate: Affiliate;

    @ManyToOne(() => Affiliate, (affiliate) => affiliate.id, { onDelete: 'NO ACTION', onUpdate: 'NO ACTION' })
    @JoinColumn({ name: 'counter_party_id' })
    counter_party: Affiliate;

    @ManyToOne(() => AffiliateReferral, (affiliateReferral) => affiliateReferral.id, { onDelete: 'NO ACTION', onUpdate: 'NO ACTION' })
    @JoinColumn({ name: 'referral_id' })
    referral: AffiliateReferral;

    @ManyToOne(() => Listing, (listing) => listing.id, { onDelete: 'NO ACTION', onUpdate: 'NO ACTION' })
    @JoinColumn({ name: 'listing_id' })
    listing: Listing;

    @Column()
    credit_value: number = 0;

    @Column()
    credit_balance: number = 0;

    @Column({
        type: 'enum',
        enum: AffiliateTransactionStatus,
        default: AffiliateTransactionStatus.new,
    })
    transaction_status: AffiliateTransactionStatus;
    
    @Column({ type: 'varchar', length: 255 })
    description: string;
}