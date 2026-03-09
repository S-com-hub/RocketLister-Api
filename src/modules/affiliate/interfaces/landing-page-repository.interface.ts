import {IBaseRepository} from 'src/core/repository/interface';
import { LandingPage } from '../entities/landing-page.entity';
export const LandingPageRepositoryInterface = 'ILandingPageRepository';

export interface ILandingPageRepository extends IBaseRepository<LandingPage>  {}
