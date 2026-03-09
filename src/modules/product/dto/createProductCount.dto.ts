import { PickType } from '@nestjs/mapped-types';
import { CreateProductVatiantDTO } from './createProductVarient.dto';
import { IsNumber, IsOptional } from 'class-validator';

export class BaseFieldsDTO extends PickType(CreateProductVatiantDTO, [
    'product_id',
    'flat_rate'
] as const) { }

export class ProductCountDto extends BaseFieldsDTO {
    @IsNumber()
    item_min: number;

    @IsNumber()
    item_max: number;

    @IsOptional()
    @IsNumber()
    sqft_range_id: number = null;
}
