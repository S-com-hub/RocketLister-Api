import { Repository } from 'typeorm';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { BaseRepository } from '../../../core/repository/base.repository';
import { LandingPage } from '../entities/landing-page.entity';
import { LandingPageAsset } from '../entities/landing-page-asset.entity';
import { ILandingPageAssetRepository } from '../interfaces/landing-page-asset-repository.interface';
import { LandingPageAssetType } from 'src/enums/landing-page-asset-type.enum';


@Injectable()
export class LandingPageAssetRepository extends BaseRepository<LandingPageAsset> implements ILandingPageAssetRepository {
    constructor(
        @InjectRepository(LandingPageAsset) private readonly landingPageAssetRepository: Repository<LandingPageAsset>
    ) {
        super(landingPageAssetRepository);
    }

    async getLandingPageAssets(affiliateId: number, assetType: LandingPageAssetType): Promise<any> {
        const data = await this.landingPageAssetRepository
            .createQueryBuilder('lpa')
            .where('(affiliate_id is null or affiliate_id=:affiliateId)', { affiliateId })
            .andWhere('lpa.asset_type = :assetType', { assetType })
            .getMany();
        return data;
    }

}
