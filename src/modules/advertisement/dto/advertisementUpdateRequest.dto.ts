import { IsDateString, IsNotEmpty, IsNumber, IsOptional, IsString } from "class-validator";

export class AdvertisementUpdateRequestDTO {
  @IsOptional()
  @IsString()
  title: string;

  @IsOptional()
  @IsString()
  description: string;

  @IsOptional()
  @IsDateString({ strict: true } as any)
  start_date: Date;

  @IsOptional()
  @IsDateString({ strict: true } as any)
  end_date: Date;

  @IsOptional()
  @IsNumber()
  discounted_price: number;

  @IsOptional()
  @IsNumber()
  price: number;

  @IsOptional()
  @IsString()
  tag: string;

  @IsOptional()
  @IsString()
  badge: string;

  @IsOptional()
  @IsString()
  discount_code: string;

  @IsNotEmpty()
  @IsNumber()
  status: number;
}
