import { IsEnum, IsNumber, IsOptional, IsString } from "class-validator";
import { LandingPageAssetSource } from "../../../enums/landing-page-asset-source.enum";
import { LandingPageAssetType } from "../../../enums/landing-page-asset-type.enum";
import { Affiliate } from "../../affiliate/entities/affiliate.entity";

export class CreateLandingPageAssetDTO {

    @IsString()
    name: string;

    @IsString()
    title: string;

    @IsEnum(LandingPageAssetSource)
    source_type: LandingPageAssetSource = LandingPageAssetSource.samples;

    @IsString()
    relative_url: string;

    @IsEnum(LandingPageAssetType)
    asset_type: LandingPageAssetType = LandingPageAssetType.image;

    @IsString()
    @IsOptional()
    props: string;

    @IsOptional()
    affiliate: Affiliate;
}
