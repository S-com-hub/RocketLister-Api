import {IBaseRepository} from 'src/core/repository/interface';
import { LandingPageAsset } from '../entities/landing-page-asset.entity';
export const LandingPageAssetRepositoryInterface = 'ILandingPageAssetRepository';

export interface ILandingPageAssetRepository extends IBaseRepository<LandingPageAsset>  {}
