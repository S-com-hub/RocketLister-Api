import { IsNumber, IsOptional, IsString } from "class-validator";

export class UpdateAdminDTO {

    @IsString()
    @IsOptional()
    username: string;

    @IsString()
    @IsOptional()
    name: string;

    @IsString()
    @IsOptional()
    email: string;

    @IsString()
    @IsOptional()
    ext: string;

    @IsString()
    @IsOptional()
    password_hash:string

    @IsString()
    @IsOptional()
    role: string;

    @IsNumber()
    @IsOptional()
    is_disabled: number;

    @IsNumber()
    @IsOptional()
    on_report: number;

    @IsString()
    @IsOptional()
    personal_address: string;

    @IsString()
    @IsOptional()
    personal_email: string;

    @IsString()
    @IsOptional()
    personal_phone: number;

    @IsString()
    @IsOptional()
    emergency_name: string;

    @IsString()
    @IsOptional()
    emergency_relation: string;

    @IsString()
    @IsOptional()
    emergency_address: string;

    @IsNumber()
    @IsOptional()
    emergency_phone: number;

    @IsString()
    @IsOptional()
    emergency_email: string;

    @IsNumber()
    @IsOptional()
    lat: number;

    @IsNumber()
    @IsOptional()
    lng: number;

    @IsNumber()
    @IsOptional()
    billing_privileges: number;


    @IsString()
    @IsOptional()
    profile_image: string;

  

}