import { IsArray, IsBoolean, IsNumber, IsOptional, IsString } from "class-validator";

class ProductList{
    product_variant_id:number;
    discount_price:number;
    visibility:number;
}

class PackageProductList{
    package_product_id:number;
    discount_price:number;
}

export class CreateDiscountCodeDTO {

    @IsNumber()
    @IsOptional()
    order_id: number;

    @IsNumber()
    @IsOptional()
    amount: number;

    @IsString()
    code: string;

    @IsString()
    @IsOptional()
    expire_time: string;

    @IsNumber()
    recurrent: number;

    @IsNumber()
    @IsOptional()
    admin_id: number;


    @IsNumber()
    @IsOptional()
    customer_id: number;

    @IsNumber()
    @IsOptional()
    brokerage_id: number;

    @IsNumber()
    @IsOptional()
    title_company_id: number;

    @IsNumber()
    @IsOptional()
    is_common: number;

    @IsNumber()
    market_id:number;

    @IsArray()
    @IsOptional()
    products: ProductList[];

    @IsArray()
    @IsOptional()
    packageProduct: PackageProductList[];

    @IsNumber()
    @IsOptional()
    has_invoice_discount:number;

    @IsNumber()
    @IsOptional()
    invoice_discount_amount:number;
}