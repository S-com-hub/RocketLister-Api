import { Repository } from 'typeorm';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { BaseRepository } from '../../../core/repository/base.repository';
import { LandingPageBinding } from '../entities/landing-page-binding.entity';
import { LandingPage } from '../entities/landing-page.entity';
import { ILandingPageBindingRepository } from '../interfaces/landing-page-binding-repository.interface';
import { UpdateLandingPageBindingDTO } from '../dto/updateLandingPageBinding.dto';

@Injectable()
export class LandingPageBindingRepository extends BaseRepository<LandingPageBinding> implements ILandingPageBindingRepository {
    constructor(
        @InjectRepository(LandingPageBinding) private readonly landingPageBindingRepository: Repository<LandingPageBinding>
    ) {
        super(landingPageBindingRepository);
    }

    async getLandingPageBinding(affiliateId: number): Promise<any> {
        let id = Number(affiliateId);
        const data = await this.landingPageBindingRepository
            .createQueryBuilder('lpb')
            .leftJoinAndSelect('lpb.landing_page', 'lp')
            .leftJoinAndSelect('lpb.affiliate', 'a')
            .leftJoinAndSelect('lpb.component_bindings', 'cb')
            .leftJoinAndSelect('cb.component', 'c')
            .where("a.id=:id", { id })
            .getOne();
        return data;
    }

    async updateBinding(affiliateId: number, updateLandingPageBindingDTO: UpdateLandingPageBindingDTO): Promise<LandingPageBinding> {
        const id = Number(affiliateId);
        const landingPageBinding = await this.landingPageBindingRepository.findOne({ where: { affiliate: { id } } });
        if (!landingPageBinding) {
            throw new Error(`Landing Page Binding not found for affiliate ID ${id}`);
        }
        const updatedLandingPageBinding = Object.assign(landingPageBinding, updateLandingPageBindingDTO);

        return this.landingPageBindingRepository.save(updatedLandingPageBinding);
    }

}
