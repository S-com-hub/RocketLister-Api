import { IsDate, IsEnum, IsNumber, IsObject, IsOptional, IsString } from "class-validator";

export class CreateBrokerageDTO {

    @IsString()
    @IsOptional()
    name: string;
    
    @IsString()
    @IsOptional()
    city: string;

    @IsString()
    @IsOptional()
    state: string;


    @IsString()
    @IsOptional()
    phone: string;

    @IsString()
    @IsOptional()
    address: string="";

    @IsNumber()
    @IsOptional()
    market_id: number;

    @IsString()
    @IsOptional()
    email: string="";

    @IsString()
    @IsOptional()
    type: string="";

    @IsString()
    @IsOptional()
    intent: string="";

    @IsString()
    @IsOptional()
    zipcode: string="";

    @IsString()
    @IsOptional()
    icon: string="";

    @IsString()
    @IsOptional()
    company_name: string="";

    @IsString()
    @IsOptional()
    first_name: string="";

    @IsString()
    @IsOptional()
    last_name: string="";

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