import { IsString, IsDateString, IsNumber, IsOptional } from "class-validator";

export class UpdateAnnouncementDTO {
  @IsOptional()
  @IsString()
  type: string;

  @IsOptional()
  @IsString()
  message: string;

  @IsDateString()
  @IsOptional()
  activates_ts: string;

  @IsDateString()
  @IsOptional()
  expires_ts: string;

  @IsNumber()
  @IsOptional()
  is_inactive: number;

  @IsString()
  @IsOptional()
  title: string;

  @IsNumber()
  @IsOptional()
  for_customer: number;

  @IsNumber()
  @IsOptional()
  all_emp: number

}
