import { IsNumber, IsOptional, IsString } from "class-validator";

export class CreateAdminDTO {

    @IsString()
    username: string;

    @IsString()
    password_hash: string;

    @IsString()
    name: string;

    @IsString()
    email: string;

    @IsString()
    ext: string;

    @IsString()
    role: string;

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
    billing_privileges: number=0;

    @IsString()
    @IsOptional()
    profile_image: string;
    




  

}