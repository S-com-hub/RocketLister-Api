import { IsString, IsDateString, IsNumber, IsNotEmpty, IsOptional } from "class-validator";
import {ApiHideProperty} from "@nestjs/swagger";

export class CreateAnnouncementDTO {
  @IsOptional()
  @IsString()
  type: string;

  @IsOptional()
  @IsString()
  message: string;

  @IsDateString()
  @IsNotEmpty()
  activates_ts: string;

  @IsDateString()
  @IsNotEmpty()
  expires_ts: string;

  @IsNumber()
  @IsNotEmpty()
  is_inactive: number;

  @IsString()
  @IsNotEmpty()
  title: string;

  @IsNumber()
  @IsOptional()
  for_customer: number;

  @IsNumber()
  @IsOptional()
  all_emp: number

  @IsNumber()
  @IsOptional()
  admin_id: number;

  @IsNumber()
  @IsOptional()
  group_id: number;

  @ApiHideProperty()
  submitted_ts: string;
}
