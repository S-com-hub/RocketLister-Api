import { IsEnum, IsNumber, IsOptional, IsString } from "class-validator";
import { LandingPageComponentType } from "src/enums/landing-page-component-type.enum";

export class UpdateLandingPageComponentDTO {
    @IsOptional()
    landing_page: any;

    @IsString()
    name: string;

    @IsString()
    description: string;

    @IsEnum(LandingPageComponentType)
    component_type: LandingPageComponentType;

    @IsString()
    default_value: string;

    @IsString()
    @IsOptional()
    props: string;
}

 