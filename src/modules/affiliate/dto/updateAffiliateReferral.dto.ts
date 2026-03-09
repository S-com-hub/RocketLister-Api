import { IsEnum, IsNumber, IsOptional, IsString, IsDate } from "class-validator";
import { ReferralMilestone } from "src/enums/referral-milestone.enum";
import { ReferralStatus } from "src/enums/referral-status.enum";

export class UpdateAffiliateReferralDTO {
    @IsNumber()
    @IsOptional()
    affiliate_id: number;

    @IsDate()
    @IsOptional()
    first_order_date: Date;

    @IsDate()
    @IsOptional()
    last_order_date: Date;

    @IsNumber()
    @IsOptional()
    order_count: number;

    @IsNumber()
    @IsOptional()
    credits_earned: number;

    @IsNumber()
    @IsOptional()
    credits_pending: number;

    @IsNumber()
    @IsOptional()
    total_order_value: number;

    @IsEnum(ReferralStatus)
    @IsOptional()
    referral_status: ReferralStatus;

    @IsEnum(ReferralMilestone)
    @IsOptional()
    referral_milestone: ReferralMilestone;
}
