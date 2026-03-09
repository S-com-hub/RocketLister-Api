import { IsDate, IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString } from "class-validator";

export class CustomerPickupLocationDTO {

    @IsNumber()
    customer_id: number;

    @IsString()
    property_address: string;

    @IsOptional()
    @IsString()
    unit :string = '';

    @IsString()
    city: string;

    @IsString()
    state: string;

    @IsString()
    zip_code: string;

    @IsNumber()
    lat: number;

    @IsNumber()
    lng: number;

    @IsNumber()
    sign_qty: number;

    @IsNumber()
    rider_qty: number;

    @IsOptional()
    @IsString()
    other: string;

    @IsString()
    date: string;

    @IsOptional()
    @IsString()
    instructions:string;

    @IsNumber()
    lockbox_qty: number;

    @IsNotEmpty()
    @IsString()
    access_time: string;

    @IsOptional()
    @IsString()
    direction_discription: string = "";
}