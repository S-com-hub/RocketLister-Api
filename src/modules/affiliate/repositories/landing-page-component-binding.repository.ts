import { Repository } from 'typeorm';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { BaseRepository } from '../../../core/repository/base.repository';
import { LandingPageComponentBinding } from '../entities/landing-page-component-binding.entity';
import { ILandingPageComponentBindingRepository } from '../interfaces/landing-page-component-binding-repository.interface';
import { UpdateLandingPageComponentBindingDTO } from '../dto/updateLandingPageComponentBinding.dto';

@Injectable()
export class LandingPageComponentBindingRepository extends BaseRepository<LandingPageComponentBinding> implements ILandingPageComponentBindingRepository {
    constructor(
        @InjectRepository(LandingPageComponentBinding) private readonly landingPageComponentBindingRepository: Repository<LandingPageComponentBinding>
    ) {
        super(landingPageComponentBindingRepository);
    }

    async getComponentBindings(query: string, filter: any): Promise<any> {
        const data = await this.landingPageComponentBindingRepository
            .createQueryBuilder('cb')
            .where(query, filter)
            .getOne();
        return data;
    }

    async getComponentBindingsByLandingPageBindingId(landingPageBindingId: number): Promise<LandingPageComponentBinding[]> {
        const id = Number(landingPageBindingId);
        const data = await this.landingPageComponentBindingRepository
            .createQueryBuilder('cb')
            .leftJoinAndSelect('cb.component', 'c')
            .where("landing_page_binding_id = :id", { id })
            .getMany();
        return data;
    }

    async removeComponentBindings(landingPageBindingId: number): Promise<void> {
        const id = Number(landingPageBindingId);
        await this.landingPageComponentBindingRepository
            .createQueryBuilder()
            .delete()
            .from(LandingPageComponentBinding)
            .where("landing_page_binding_id = :id", { id })
            .execute();
    }

    async addComponentBindings(landingPageBindingId: number, dtos: UpdateLandingPageComponentBindingDTO[]): Promise<void> {
        if(dtos && dtos.length > 0) {
            let values = [...dtos]
            let result = await this.landingPageComponentBindingRepository
                .createQueryBuilder()
                .insert()
                .into(LandingPageComponentBinding)
                .values(values)
                .execute();
        }            
    };
}
