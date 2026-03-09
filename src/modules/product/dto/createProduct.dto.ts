import { IsArray, IsNumber, IsOptional, IsString } from "class-validator";
import { CreateProductVatiantDTO } from "./createProductVarient.dto";

export class CreateProductDTO {
    @IsOptional()
    @IsString()
    code: string;

    @IsOptional()
    @IsString()
    name: string;

    @IsOptional()
    @IsString()
    price: number;

    @IsOptional()
    @IsString()
    description: string;


    @IsOptional()
    @IsString()
    more_information: string;


    @IsString()
    @IsOptional()
    nice_name: string;

    @IsString()
    @IsOptional()
    show_price: number;

    @IsString()
    @IsOptional()
    photographer_description: string;

    @IsNumber()
    @IsOptional()
    has_sqft_pricing: number;

    @IsOptional()
    @IsNumber()
    addon_type_id:number;

    @IsString()
    @IsOptional()
    view_type: string;

    @IsNumber()
    @IsOptional()
    parent_product_id: number;

    @IsString()
    @IsOptional()
    button_action: string;

    @IsNumber()
    @IsOptional()
    company_id: number;

    @IsNumber()
    @IsOptional()
    is_addon: number;

    @IsNumber()
    @IsOptional()
    is_featured: number;

    @IsNumber()
    @IsOptional()
    distance_charge: number;

    @IsArray()
    @IsOptional()
    product_photos:[];

    @IsOptional()
    productVariant:CreateProductVatiantDTO;

}