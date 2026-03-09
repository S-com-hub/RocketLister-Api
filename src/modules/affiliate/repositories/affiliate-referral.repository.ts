import { Repository } from 'typeorm';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { BaseRepository } from '../../../core/repository/base.repository';
import { IBaseRepository } from '../../../core/repository/interface/base-repository.interface';
import { AffiliateReferral } from '../entities/affiliate-referral.entity';
import { IAffiliateReferralRepository } from "../interfaces/affiliate-referral-repository.interface";
import { AffiliateStatus } from '../../../enums/affiliate-status.enum';

@Injectable()
export class AffiliateReferralRepository extends BaseRepository<AffiliateReferral> implements IAffiliateReferralRepository {
    constructor(
        @InjectRepository(AffiliateReferral) private readonly affiliateReferralRepository: Repository<AffiliateReferral>
    ) {
            super(affiliateReferralRepository);
    }

    async getAffiliateReferralById(query: string, filter: any): Promise<any> {
        const data = await this.affiliateReferralRepository
          .createQueryBuilder('affiliate-referral')
          .leftJoinAndSelect('affiliate-referral.customer', 'customer')
          .leftJoinAndSelect('affiliate-referral.affiliate', 'affiliate')
          .where(query, filter)
          .getOne();
        return data
      }
      
    async getAffiliateReferrals(pagination: any, name: string, status: string): Promise<any> {
        const limit = Number(pagination.limit);
        const offset = (Number(pagination.page) - 1) * limit;
        let query = this.affiliateReferralRepository.createQueryBuilder('affiliate-referral')
            .leftJoinAndSelect('affiliate-referral.customer', 'customer')
            .leftJoinAndSelect('affiliate-referral.affiliate', 'affiliate');
        const total = await query.getCount();
        if (name) {
            query = query.andWhere('customer.name LIKE :name', { name: `%${name}%` });
        }
        if (status) {
            query = query.andWhere('affiliate-referral.status = :status', { status });
        }
        const data = await query
            .skip(offset)
            .take(limit)
            .getMany();
        return {data, total};
    }

    async getReferralsByAffiliate(affiliateId: number, pagination: any = null, name: string, status: string): Promise<any> {
        let query = this.affiliateReferralRepository.createQueryBuilder('affiliate-referral')
            .leftJoinAndSelect('affiliate-referral.customer', 'customer')
            .leftJoinAndSelect('affiliate-referral.affiliate', 'affiliate')
            .where('affiliate.id = :affiliateId', { affiliateId })
            .orderBy('customer.name', 'ASC');
        const total = await query.getCount();
        let filterValue: any = {};
        let filterQuery = "";
        if (pagination) {
            const limit = Number(pagination.limit);
            const offset = (Number(pagination.page) - 1) * limit;
            query = query.skip(offset).take(limit);
        }
        if (name) {
            query = query.andWhere('customer.name LIKE :name', { name: `%${name}%` });
        }
        if (status) {
            query = query.andWhere('affiliate-referral.status = :status', { status });
        }
        const data = await query
            .getMany();
        return {data, total};
    }
    async getReferralsByCustomer(customerId: number, pagination: any = null, searchValue: string = null): Promise<any> {
        let query = this.affiliateReferralRepository.createQueryBuilder('affiliate-referral')
            .leftJoinAndSelect('affiliate-referral.customer', 'customer')
            .leftJoinAndSelect('affiliate-referral.affiliate', 'affiliate')
            .where('customer.id = :customerId', { customerId })
            .orderBy('name', 'ASC');
        const total = await query.getCount();
        let filterValue: any = {};
        let filterQuery = "";
        if (pagination) {
            const limit = Number(pagination.limit);
            const offset = (Number(pagination.page) - 1) * limit;
            query = query.skip(offset).take(limit);
        }
        if (searchValue) {
            query = query.andWhere('customer.name LIKE :searchValue', { searchValue: `%${searchValue}%` });
        }   
        const data = await query
            .getMany();
        return {data, total};
    }

}