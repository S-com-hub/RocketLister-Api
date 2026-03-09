import { Repository } from 'typeorm';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { BaseRepository } from '../../../core/repository/base.repository';
import { IBaseRepository } from '../../../core/repository/interface/base-repository.interface';
import { AffiliateTransaction } from '../entities/affiliate-transaction.entity';
import { IAffiliateTransactionRepository } from "../interfaces/affiliate-transaction-repository.interface";
import { AffiliateTransactionType } from '../../../enums/affiliate-transaction-type.enum';
import { AffiliateTransactionStatus } from '../../../enums/affiliate-transaction-status.enum';

@Injectable()
export class AffiliateTransactionRepository extends BaseRepository<AffiliateTransaction> implements IAffiliateTransactionRepository {
    constructor(
        @InjectRepository(AffiliateTransaction) private readonly affiliateTransactionRepository: Repository<AffiliateTransaction>
    ) {
            super(affiliateTransactionRepository);
    }

    async getAffiliateTransactionById(query: string, filter: any): Promise<any> {
        const data = await this.affiliateTransactionRepository
            .createQueryBuilder('affiliate-transaction')
            .leftJoinAndSelect('affiliate-transaction.affiliate', 'affiliate')
            .leftJoinAndSelect('affiliate-transaction.counter_party', 'affiliate')
            .leftJoinAndSelect('affiliate-transaction.referral', 'referral')
            .leftJoinAndSelect('referral.customer', 'customer')
            .leftJoinAndSelect('affiliate-transaction.listing', 'listing')
            .where(query, filter)
            .getOne();
        return data
      }
      
    async getTransactionsByAffiliate(affiliateId: number, pagination: any, name: string, status: string): Promise<any> {
        const limit = Number(pagination.limit);
        const offset = (Number(pagination.page) - 1) * limit;
        let query = this.affiliateTransactionRepository.createQueryBuilder('affiliate-transaction')
            .leftJoinAndSelect('affiliate-transaction.affiliate', 'affiliate')
            .leftJoinAndSelect('affiliate-transaction.counter_party', 'counter_party')
            .leftJoinAndSelect('affiliate-transaction.referral', 'referral')
            .leftJoinAndSelect('referral.customer', 'customer')
            .leftJoinAndSelect('affiliate-transaction.listing', 'listing')
        if (affiliateId > 0) {
            query = query.andWhere('affiliate.id = :affiliateId', { affiliateId: affiliateId });
        }
        query = query.orderBy('affiliate-transaction.created_at', 'DESC');
        const total = await query.getCount();
        const data = await query
            .skip(offset)
            .take(limit)
            .getMany();
        return {data, total};
    }

}