import { IsEnum, IsNumber, IsOptional, IsString } from "class-validator";

export class DefaultLandingPageComponentBindingDTO {
    component: any;

    @IsString()
    value: string;

    @IsString()
    props: string;
}