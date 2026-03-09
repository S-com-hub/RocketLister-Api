import { IsNumber, IsOptional, IsString } from "class-validator";

export class CreateProductVatiantDTO {

    @IsNumber()
    @IsOptional()
    product_id: number;

    @IsNumber()
    @IsOptional()
    squarefoot_id: number;

    @IsNumber()
    @IsOptional()
    package_id: number;

    @IsNumber()
    @IsOptional()
    market_id: number;
    
    @IsNumber()
    @IsOptional()
    per_photo: number;

    @IsNumber()
    @IsOptional()
    flat_rate: number;
    
    @IsNumber()
    @IsOptional()
    service_time: number;
    
    @IsNumber()
    @IsOptional()
    price: number;


}