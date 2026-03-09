import { IsArray, IsBoolean, IsNumber, IsOptional, IsString } from "class-validator";


export class UpdateContactDTO {

    @IsString()
    @IsOptional()
    first_name: string;

    @IsString()
    @IsOptional()
    last_name: string;

    @IsString()
    @IsOptional()
    company_name: string;

    @IsNumber()
    @IsOptional()
    created_at: number;

    @IsNumber()
    @IsOptional()
    updated_at: number;

    @IsString()
    @IsOptional()
    email: string;

    @IsString()
    @IsOptional()
    email_type: string;

    @IsString()
    @IsOptional()
    email_intent: string;

    @IsNumber()
    @IsOptional()
    customer_id: number;

    @IsNumber()
    @IsOptional()
    brokerage_id: number;

    @IsNumber()
    @IsOptional()
    title_company_id: number;

    @IsString()
    @IsOptional()
    phone_number: string;

    @IsString()
    @IsOptional()
    phone_type: string;

    @IsNumber()
    @IsOptional()
    email_contact_id: number;

    @IsNumber()
    @IsOptional()
    phone_contact_id: number;

    @IsNumber()
    @IsOptional()
    customer_email_id: number;


    @IsNumber()
    @IsOptional()
    brokerage_email_id: number;

    @IsNumber()
    @IsOptional()
    title_company_email_id: number;
    
    
}