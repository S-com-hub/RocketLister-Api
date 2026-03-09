import {IBaseRepository} from 'src/core/repository/interface';
import { LandingPageComponent } from '../entities/landing-page-component.entity';
export const LandingPageComponentRepositoryInterface = 'ILandingPageComponentRepository';

export interface ILandingPageComponentRepository extends IBaseRepository<LandingPageComponent>  {}
