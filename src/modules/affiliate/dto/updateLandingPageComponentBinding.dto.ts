import { IsEnum, IsNumber, IsOptional, IsString } from "class-validator";

export class UpdateLandingPageComponentBindingDTO {
    landing_page_binding: any;

    component: any;

    @IsString()
    value: string;

    @IsString()
    props: string;
}