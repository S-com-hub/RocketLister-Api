import { DeepPartial, Repository } from 'typeorm';
import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { BaseRepository } from '../../../core/repository/base.repository';
import { IBaseRepository } from '../../../core/repository/interface/base-repository.interface';
import { Affiliate } from '../entities/affiliate.entity';
import { IAffiliateRepository } from "../interfaces/affiliate-repository.interface";
import { AffiliateStatus } from '../../../enums/affiliate-status.enum';
import { filter } from 'jszip';

@Injectable()
export class AffiliateRepository extends BaseRepository<Affiliate> implements IAffiliateRepository {
    constructor(
        @InjectRepository(Affiliate) private readonly affiliateRepository: Repository<Affiliate>
    ) {
            super(affiliateRepository);
    }

    async createAffiliate(data: Affiliate): Promise<Affiliate> {
        const email = data.email;
        if(!email) {
            throw new BadRequestException('Email is required to create an affiliate');
        } else {
            const existingAffiliate = await this.affiliateRepository.findOne({ where: { email } });
            if (existingAffiliate) {
                throw new BadRequestException('An affiliate with this email already exists');
            }
        }
        const affiliate = this.affiliateRepository.create(data);
        return this.affiliateRepository.save(affiliate);
    }
    async getAffiliateById(query: string, filter: any): Promise<any> {
        const data = await this.affiliateRepository
          .createQueryBuilder('affiliate')
          .leftJoinAndSelect('affiliate.customer', 'customer')
          .leftJoinAndSelect('affiliate.market', 'market')
          .leftJoinAndSelect('affiliate.brokerage', 'brokerage')
          .leftJoinAndSelect('affiliate.title_company', 'title_company')
          .where(query, filter)
          .getOne();
        return data
      }
      
    async getAffiliateList(pagination: any, filters: any): Promise<any> {
        const limit = Number(pagination.limit);
        const offset = (Number(pagination.page) - 1) * limit;
        let query = this.affiliateRepository.createQueryBuilder('affiliate')
            .leftJoinAndSelect('affiliate.market', 'market')
            .leftJoinAndSelect('affiliate.customer', 'customer')
            .leftJoinAndSelect('affiliate.brokerage', 'brokerage')
            .leftJoinAndSelect('affiliate.title_company', 'title_company');
        let filterValue: any = {};
        let filterQuery = "";
        if(filters.name) {
            filterQuery += "(affiliate.name LIKE :name OR affiliate.email LIKE :name)";
            filterValue.name = `%${filters.name}%`;
        }
        if(filters.market_id) {
            if (filterQuery.length > 0) {
                filterQuery += " AND ";
            }
            filterQuery += "affiliate.market_id = :marketId ";
            filterValue.marketId = filters.market_id;
        }
        if(filters.affiliate_type) {
            if (filterQuery.length > 0) {
                filterQuery += " AND ";
            }   
            filterQuery += "affiliate.affiliate_type = :affiliateType ";
            filterValue.affiliateType = filters.affiliate_type;
        }
        if(filters.affiliate_status) {
            if (filterQuery.length > 0) {
                filterQuery += " AND ";
            }
            filterQuery += "affiliate.affiliate_status = :affiliateStatus ";
            filterValue.affiliateStatus = filters.affiliate_status;
        }   
        const total = await query.getCount();
        const data = await query
            .where(filterQuery,filterValue)
            .skip(offset)
            .take(limit)
            .getMany();
        return {data, total};
    }

    async getAffiliateLinks(): Promise<any> {
        let query = this.affiliateRepository.createQueryBuilder('affiliate')
            .select(['id','name','affiliate_link'])
            .where('affiliate_status = :status', { status: 'active' })
            .orderBy('name', 'ASC');
        const data = await query
            .getRawMany();
        return data;
    }

    async getAffiliateByLink(affiliateLink: string): Promise<any> {
        let query = this.affiliateRepository.createQueryBuilder('affiliate')
            .select(['id','name','affiliate_link'])
            .where('affiliate_link = :affiliateLink', { affiliateLink })
            .andWhere('affiliate_status = :status', { status: AffiliateStatus.active })
            .orderBy('name', 'ASC');
        const data = await query
            .getOne();
        return data;
    }
}