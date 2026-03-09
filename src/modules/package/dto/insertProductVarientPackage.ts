
import { IsBooleanString, IsOptional, IsString, IsNumber, IsArray, ValidateIf } from "class-validator";

export class InsertProductVarientPackageDto {

    @IsArray()
    products:number[];
    
    @IsArray()
    product_varients:{price:number,product_variant_id:number}[];

}

export default InsertProductVarientPackageDto;