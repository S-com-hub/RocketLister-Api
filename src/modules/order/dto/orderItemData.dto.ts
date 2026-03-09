import { IsNumber, IsOptional } from "class-validator";

export interface ProductMeta {
    images?: {
        value?: string;
    }[];
    fields: { [key: string]: string }[];
    additionalCost?:number
}

export class OrderItemDTO {
    @IsNumber()
    @IsOptional()
    package_id: number;

    @IsNumber()
    @IsOptional()
    product_variant_id: number;

    @IsOptional()
    code: string;

    @IsNumber()
    @IsOptional()
    product_id: number;

    @IsNumber()
    price: number;

    @IsNumber()
    time: number;

    @IsOptional()
    meta: ProductMeta;

    qty: number;
    
}