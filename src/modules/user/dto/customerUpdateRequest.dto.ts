import { IsDate, IsEnum, IsNumber, IsOptional, IsString } from "class-validator";

export class CustomerUpdateRequestDTO {

    @IsOptional()
    @IsNumber()
    username: number;

    @IsOptional()
    @IsString()
    phone: string;

    @IsOptional()
    @IsString()
    city: string;

    @IsOptional()
    @IsString()
    state: string;

    @IsOptional()
    @IsString()
    website_url: string;

    @IsOptional()
    @IsString()
    license_number: string;


    @IsOptional()
    @IsString()
    marketing_name: string;


    @IsOptional()
    @IsString()
    marketing_phone: string;


    @IsOptional()
    @IsString()
    marketing_email: string;

    @IsNumber()
    @IsOptional()
    contact_id: number;


    @IsNumber()
    @IsOptional()
    email_contact_id: number;

    @IsNumber()
    @IsOptional()
    phone_contact_id: number;


    @IsNumber()
    @IsOptional()
    brokerage_email_id: number;
}