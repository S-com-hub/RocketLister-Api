import { isArray, IsNumber, IsString } from "class-validator";
import { OrderItem } from "../entities/order-item.entity";

export class UpdateOrderDto {

    @IsNumber()
    customer_id: number;

    @IsNumber()
    total: number;

    @IsNumber()
    created_ts: number;

    @IsString()
    payment_method: string;

    @IsString()
    transaction_id: string;

    @IsString()
    payment_description: string;

    @IsString()
    description: string;

    @IsNumber()
    discount_code: number;

    @IsNumber()
    discount_amount: number;
}