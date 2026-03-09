import { IsEnum, IsNumber, IsOptional, IsString } from "class-validator";
import { LandingPageSource } from "src/enums/landing-page-source.enum";

export class CreateLandingPageDTO {

    @IsString()
    name: string;

    @IsString()
    title: string;

    @IsString()
    @IsOptional()
    props: string;
    
    @IsString()
    @IsOptional()
    description: string;

    @IsEnum(LandingPageSource)
    source_type: LandingPageSource = LandingPageSource.stock;

    @IsString()
    @IsOptional()
    content_id: string;
}
