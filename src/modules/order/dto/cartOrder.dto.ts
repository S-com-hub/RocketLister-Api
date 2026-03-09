import { isArray, IsNumber, IsObject, IsOptional, IsString } from "class-validator";
import { OrderItem } from "../entities/order-item.entity";

export class CartDto {

    @IsObject()
    data: string;

    @IsNumber()
    @IsOptional()
    orderfor: number;
}