import { Repository } from 'typeorm';
import { Inject, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { BaseRepository } from '../../../core/repository/base.repository';
import { LandingPageComponent } from '../entities/landing-page-component.entity';
import { ILandingPageComponentRepository } from '../interfaces/landing-page-component-repository.interface';
import { UpdateLandingPageComponentDTO } from '../dto/updateLandingPageComponent.dto';

@Injectable()
export class LandingPageComponentRepository extends BaseRepository<LandingPageComponent> implements ILandingPageComponentRepository {
    constructor(
        @InjectRepository(LandingPageComponent) private readonly landingPageComponentRepository: Repository<LandingPageComponent>
    ) {
        super(landingPageComponentRepository);
    }

    async getLandingPageComponents(query: string, filter: any): Promise<any> {
        const data = await this.landingPageComponentRepository
            .createQueryBuilder('landing_page_component')
            .leftJoinAndSelect('landing_page_component.landing_page', 'landing_page')
            .where(query, filter)
            .getMany();
        return data;
    }

    async getLandingPageComponentsByLandingPageId(landingPageId: number): Promise<LandingPageComponent[]> {
        const id = Number(landingPageId);
        const data = await this.landingPageComponentRepository
            .createQueryBuilder('landing_page_component')
            .leftJoinAndSelect('landing_page_component.landing_page', 'landing_page')
            .where("landing_page.id = :id", { id })
            .getMany();
        return data;
    }

    async updateLandingPageComponents(landingPageId: number, components: UpdateLandingPageComponentDTO[]): Promise<void> {
        const id = Number(landingPageId);
        if(components && id > 0) {
            await this.landingPageComponentRepository.delete({ landing_page: { id } });
            const newComponents = components.map(component => {
                const newComponent = this.landingPageComponentRepository.create({
                    ...component,
                    landing_page: { id }
                });
                return newComponent;
            });
            await this.landingPageComponentRepository.save(newComponents);
        }
    }

}
