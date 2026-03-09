import { IsBooleanString, IsOptional, IsString, IsNumber, IsArray, ValidateIf } from "class-validator";

export class PackageCreateDto {

    @IsOptional()
    @IsBooleanString()
    status: boolean;

    @IsString()
    code: string;

    @IsString()
    name: string;

    @IsNumber()
    price: number;

    @IsNumber()
    category_id:number;

    @IsOptional()
    customer_id:number;

    @IsOptional()
    @ValidateIf((object, value) => value !== null)
    brokerage_id!:number|null;

    @IsOptional()
    @IsNumber()
    parent_package_id:number;

    @IsOptional()
    @IsNumber()
    web_position:number=0;

    @IsArray()
    products:number[];
    
    @IsArray()
    product_varients:{price:number,product_variant_id:number}[];

}

export default PackageCreateDto;