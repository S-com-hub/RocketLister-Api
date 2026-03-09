import { IsBooleanString, IsOptional } from "class-validator";

export class OrderListFilterDto {

    @IsOptional()
    @IsBooleanString()
    status: boolean;

    @IsOptional()
    sort: number;

    @IsOptional()
    page: number;

    @IsOptional()
    limit: number;

    @IsOptional()
    skip: number;

    @IsOptional()
    name: String;

}

export default OrderListFilterDto;