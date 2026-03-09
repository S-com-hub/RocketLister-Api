import { IsBoolean, IsEnum, IsNumber, IsOptional, IsString } from "class-validator";
import { AffiliateType } from "../../../enums/affiliate-type.enum";
import { AffiliateStatus } from "../../../enums/affiliate-status.enum";
import { AffiliateTier } from "../../../enums/affiliate-tier.enum";

export class UpdateAffiliateDTO {

    @IsNumber()
    @IsOptional()
    market_id: number;

    @IsString()
    @IsOptional()
    first_name: string;

    @IsString()
    @IsOptional()
    last_name: string;

    @IsString()
    @IsOptional()
    name: string;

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

    @IsString()
    @IsOptional()
    brokerage_icon: string;

    @IsNumber()
    @IsOptional()
    title_company_id: number;

    @IsString()
    @IsOptional()
    title_company_icon: string;

    @IsString()
    @IsOptional()
    address: string;

    @IsString()
    @IsOptional()
    state: string;

    @IsString()
    @IsOptional()
    city: string;

    @IsString()
    @IsOptional()
    zipcode: string;

    @IsBoolean()
    @IsOptional()
    is_login_enabled: boolean;

    @IsString()
    @IsOptional()
    password: string;
    
    @IsEnum(AffiliateType)
    @IsOptional()
    affiliate_type: AffiliateType = AffiliateType.other;

    @IsEnum(AffiliateStatus)
    @IsOptional()
    affiliate_status: AffiliateStatus = AffiliateStatus.inactive;    

    @IsEnum(AffiliateTier)
    @IsOptional()
    affiliate_tier: AffiliateTier = AffiliateTier.normal;

    @IsString()
    @IsOptional()
    affiliate_link: string;

    @IsNumber()
    @IsOptional()
    referral_count: number;

    @IsNumber()
    @IsOptional()
    order_count: number;

    @IsNumber()
    @IsOptional()
    credits_earned: number;

    @IsNumber()
    @IsOptional()
    credits_used: number;

    @IsNumber()
    @IsOptional()
    credits_pending: number;

    @IsNumber()
    @IsOptional()
    credit_balance: number;

    @IsNumber()
    @IsOptional()
    credit_cap: number;

    @IsNumber()
    @IsOptional()
    total_order_value: number;
}