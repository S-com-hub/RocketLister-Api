import { IsEnum, IsNumber, IsOptional, IsString } from "class-validator";
import { LandingPageSource } from "src/enums/landing-page-source.enum";

export class UpdateLandingPageDTO {

    @IsString()
    @IsOptional()
    name: string;

    @IsString()
    @IsOptional()
    title: string;

    @IsString()
    @IsOptional()
    props: string;
    
    @IsString()
    @IsOptional()
    description: string;

    @IsEnum(LandingPageSource)
    @IsOptional()
    source_type: LandingPageSource = LandingPageSource.stock;

    @IsString()
    @IsOptional()
    content_id: string;
}
