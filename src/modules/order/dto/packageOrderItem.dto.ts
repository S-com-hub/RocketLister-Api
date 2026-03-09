import { IsNumber, IsOptional, IsString } from "class-validator";

export interface ProductMeta {
    images?: {
        value?: string;
    }[];
    fields: { [key: string]: string }[];
    additionalCost?:number
}

export class PackageOrderItemDto {
    @IsNumber()
    @IsOptional()
    product_id: number;

    @IsNumber()
    @IsOptional()
    product_variant_id: number;

    @IsOptional()
    code: string;

    @IsNumber()
    qty: number;

    @IsString()
    description: string;

    @IsNumber()
    price: number;

    @IsNumber()
    time: number;

    @IsOptional()
    meta: ProductMeta;


}