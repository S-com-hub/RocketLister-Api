import { IsArray, IsBooleanString, IsNumber, IsObject, IsOptional, IsString } from "class-validator";

export class PackageUpdateDto {


    @IsString()
    @IsOptional()
    code: string;

    @IsString()
    @IsOptional()
    name: string;

    @IsNumber() 
    @IsOptional()
    price: number;

    @IsNumber()
    @IsOptional()
    category_id:number;

    @IsOptional()
    @IsOptional()
    customer_id:number;

    @IsOptional()
    @IsOptional()
    brokerage_id!:number|null;

    @IsOptional()
    @IsNumber()
    parent_package_id:number;

    @IsOptional()
    @IsNumber()
    web_position:number=0;

    @IsOptional()
    @IsArray()
    product_varients:{price:number,package_product_variant_id:number}[];

}

export default PackageUpdateDto;