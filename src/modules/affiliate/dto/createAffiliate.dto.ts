import { IsBoolean, IsEnum, IsNumber, IsOptional, IsString } from "class-validator";
import { AffiliateType } from "../../../enums/affiliate-type.enum";
import { AffiliateStatus } from "../../../enums/affiliate-status.enum";
import { AffiliateTier } from "../../../enums/affiliate-tier.enum";

export class CreateAffiliateDTO {

    @IsNumber()
    market_id: number;

    @IsString()
    name: string;

    @IsString()
    @IsOptional()
    first_name: string;

    @IsString()
    @IsOptional()
    last_name: string;

    @IsString()
    @IsOptional()
    password: string;

    @IsBoolean()
    @IsOptional()
    is_login_enabled: boolean = false;
    
    @IsString()
    @IsOptional()
    email: string;

    @IsString()
    @IsOptional()
    phone: string;

    @IsNumber()
    @IsOptional()
    customer_id: number;

    @IsNumber()
    @IsOptional()
    brokerage_id: number;

    @IsNumber()
    @IsOptional()
    title_company_id: number;

    @IsEnum(AffiliateType)
    affiliate_type: AffiliateType = AffiliateType.other;

    @IsEnum(AffiliateStatus)
    affiliate_status: AffiliateStatus = AffiliateStatus.inactive;    

    @IsEnum(AffiliateTier)
    affiliate_tier: AffiliateTier = AffiliateTier.normal;

    @IsString()
    @IsOptional()
    affiliate_link: string;

    @IsNumber()
    @IsOptional()
    credit_cap: number = 0;
}