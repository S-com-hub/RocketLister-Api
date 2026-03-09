import { IsEnum, IsNumber, IsOptional, IsString } from "class-validator";
import { LandingPage } from '../entities/landing-page.entity';
import { DefaultLandingPageComponentBindingDTO } from './defaultLandingPageComponentBinding.dto';

export class DefaultLandingPageBindingDTO {

    landing_page: LandingPage;

    component_bindings: DefaultLandingPageComponentBindingDTO[];
}