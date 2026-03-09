import { IsEnum, IsNumber, IsOptional, IsString } from "class-validator";
import { AffiliateType } from "../../../enums/affiliate-type.enum";
import { AffiliateStatus } from "../../../enums/affiliate-status.enum";
import { AffiliateTier } from "../../../enums/affiliate-tier.enum";

export class CreateAffiliateReferralDTO {
    @IsNumber()
    affiliate_id: number;

    @IsNumber()
    customer_id: number;
}