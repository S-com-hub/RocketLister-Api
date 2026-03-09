import { IsArray, IsBoolean, IsDate, IsNumber, IsOptional, IsString } from "class-validator";


export class CreateContactDTO {

    @IsString()
    @IsOptional()
    first_name: string;

    @IsNumber()
    @IsOptional()
    contact_id: number;

    @IsString()
    @IsOptional()
    last_name: string;

    @IsString()
    @IsOptional()
    company_name: string;

    @IsDate()
    @IsOptional()
    created_at: Date;

    @IsDate()
    @IsOptional()
    updated_at: Date;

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
    
    
}