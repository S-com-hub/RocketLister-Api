import { IsArray, IsBoolean, IsEmpty, IsNotEmpty, IsNumber, IsOptional, IsString } from "class-validator";

export class RegisterRequestDTO {
  

  @IsNotEmpty()
  @IsString()
  username: string;

  @IsNotEmpty()
  @IsString()
  first_name: string;

  @IsNotEmpty()
  @IsString()
  last_name: string;

  @IsNotEmpty()
  @IsString()
  password_hash: string;

  @IsNotEmpty()
  @IsString()
  email: string;

  @IsArray()
  @IsOptional()
  brokerage: number[];

  @IsString()
  phone: string;

  @IsString()
  @IsOptional()
  photo_filename: string;

  @IsString()
  @IsOptional()
  logo_filename: string;

  @IsArray()
  @IsOptional()
  markets: number[];

  @IsString()
  @IsOptional()
  city: string;

  @IsString()
  @IsOptional()
  zip_code: string;

  @IsString()
  @IsOptional()
  state: string;

  @IsString()
  @IsOptional()
  address: string;

  @IsString()
  @IsOptional()
  mls_login: string;

  @IsString()
  @IsOptional()
  mls_password: string;

  @IsString()
  @IsOptional()
  email_type: string;

  @IsString()
  @IsOptional()
  email_intent: string;

  @IsBoolean()
  @IsOptional()
  is_invoice_customer:boolean;

  @IsString()
  @IsOptional()
  referral_from:string;

  @IsString()
  @IsOptional()
  referral_source_name:string;

  @IsNumber()
  @IsOptional()
  referral_source_id:number;

}
