import { IsArray, IsBoolean, IsEmpty, IsNotEmpty, IsNumber, IsOptional, IsString } from "class-validator";

export class UpdateCustomerRequestDTO {

    @IsOptional()
    @IsString()
    username: string;

    @IsOptional()
    @IsString()
    first_name: string;

    @IsOptional()
    @IsString()
    last_name: string;

    @IsOptional()
    @IsString()
    name: string;
    
    @IsOptional()
    @IsString()
    email: string;

    @IsOptional()
    @IsString()
    password_hash: string;

    @IsArray()
    @IsOptional()
    brokerage: number[];

    @IsString()
    @IsOptional()
    phone: string;

    @IsString()
    @IsOptional()
    state: string;

    @IsString()
    @IsOptional()
    zip_code: string;

    @IsString()
    @IsOptional()
    mls_login: string;

    @IsString()
    @IsOptional()
    mls_password: string;

    @IsString()
    @IsOptional()
    logo_filename: string;

    @IsString()
    @IsOptional()
    photo_filename: string;

    @IsString()
    @IsOptional()
    address: string="";

    @IsString()
    @IsOptional()
    city: string="";

    @IsArray()
    @IsOptional()
    markets: number[];

    @IsNumber()
    @IsOptional()
    is_disabled: number;

    @IsNumber()
    @IsOptional()
    is_deleted: number;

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
    customer_email_id: number;

    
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
    website_url: string;

    @IsString()
    @IsOptional()
    license_number: string;
}