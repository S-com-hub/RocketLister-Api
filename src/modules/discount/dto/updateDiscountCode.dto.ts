import { IsArray, IsNumber, IsOptional, IsString } from "class-validator";

class ProductDiscountList{
    product_variant_discount_id:string;
    discount_price:number;
    visibility:number;
}

class PackageProductDiscountList{
    package_product_discount_id:number;
    discount_price:number;
}

class ProductList{
    product_variant_id:number;
    discount_price:number;
    visibility:number;
}

class PackageProductList{
    package_product_id:number;
    discount_price:number;
}


export class UpdateDiscountCodeDTO {

   

    @IsNumber()
    @IsOptional()
    amount: number;

    @IsString()
    @IsOptional()
    expire_time: string;


    @IsString()
    @IsOptional()
    code: string;

    @IsNumber()
    @IsOptional()
    recurrent: number;
  
    @IsNumber()
    @IsOptional()
    customer_id: number;

    @IsNumber()
    @IsOptional()
    brokerage_id: number;

    @IsNumber()
    @IsOptional()
    is_common: number;

    @IsNumber()
    @IsOptional()
    title_company_id: number;

    @IsNumber()
    market_id:number;

    @IsArray()
    @IsOptional()
    products: ProductList[];

    @IsArray()
    @IsOptional()
    packageProduct: PackageProductList[];

    @IsArray()
    @IsOptional()
    productsDiscount : ProductDiscountList[];

    @IsArray()
    @IsOptional()
    packageProductDiscount : PackageProductDiscountList[];

    @IsNumber()
    @IsOptional()
    has_invoice_discount:number;

    @IsNumber()
    @IsOptional()
    invoice_discount_amount:number;

}