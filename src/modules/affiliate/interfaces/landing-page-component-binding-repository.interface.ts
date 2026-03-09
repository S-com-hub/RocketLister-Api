import {IBaseRepository} from 'src/core/repository/interface';
import { LandingPageComponentBinding } from '../entities/landing-page-component-binding.entity';
export const LandingPageComponentBindingRepositoryInterface = 'ILandingPageComponentBindingRepository';

export interface ILandingPageComponentBindingRepository extends IBaseRepository<LandingPageComponentBinding>  {}
