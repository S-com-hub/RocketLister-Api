import {IBaseRepository} from 'src/core/repository/interface';
import { LandingPageBinding } from '../entities/landing-page-binding.entity';
export const LandingPageBindingRepositoryInterface = 'ILandingPageBindingRepository';

export interface ILandingPageBindingRepository extends IBaseRepository<LandingPageBinding>  {}
