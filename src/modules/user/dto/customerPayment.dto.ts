import { IsDate, IsEnum, IsNumber, IsObject, IsOptional, IsString } from "class-validator";

export class CustomerPaymentDTO {

    @IsObject()
    card_details: object;
    
    @IsObject()
    @IsOptional()
    order: object;

    @IsObject()
    @IsOptional()
    billing_address: object;

}