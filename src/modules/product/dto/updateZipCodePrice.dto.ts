import { IsArray, IsNumber, IsOptional, IsString } from "class-validator";

export class UpdateZipCodePrice {

    @IsOptional()
    @IsNumber()
    price:number;


    @IsOptional()
    @IsNumber()
    brokerageId:number;


    @IsOptional()
    @IsNumber()
    customerId:number;
}