import { Repository } from 'typeorm';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { BaseRepository } from '../../../core/repository/base.repository';
import { LandingPage } from '../entities/landing-page.entity';
import { ILandingPageRepository } from '../interfaces/landing-page-repository.interface';
import { CreateLandingPageDTO } from '../dto/createLandingPage.dto';
import { UpdateLandingPageDTO } from '../dto/updateLandingPage.dto';


@Injectable()
export class LandingPageRepository extends BaseRepository<LandingPage> implements ILandingPageRepository {
    constructor(
        @InjectRepository(LandingPage) private readonly landingPageRepository: Repository<LandingPage>
    ) {
        super(landingPageRepository);
    }

    async getLandingPages(query: string, filter: any): Promise<any> {
        const data = await this.landingPageRepository
            .createQueryBuilder('landing_page')
            .where(query, filter)
            .getMany();
        return data;
    }

    async getLandingPage(id: number): Promise<LandingPage> {
        return this.landingPageRepository.findOne({ where: { id } });
    }

    async addUniqueLandingPage(createLandingPageDTO: CreateLandingPageDTO): Promise<LandingPage> {
        const existingPage = await this.landingPageRepository.findOne({ where: { name: createLandingPageDTO.name } });
        if (existingPage) {
            throw new Error('Landing page with this name already exists.');
        }
        const landingPage = await this.createAndGetEntity(createLandingPageDTO);
        return landingPage;
    }

    async updateLandingPage(id: number, updateLandingPageDTO: UpdateLandingPageDTO): Promise<LandingPage> {
        await this.landingPageRepository.update(id, updateLandingPageDTO);
        return this.landingPageRepository.findOne({ where: { id } });
    }   

    async deleteLandingPage(id: number) {
        await this.landingPageRepository.remove({ id: id } as LandingPage);
    }   
}
