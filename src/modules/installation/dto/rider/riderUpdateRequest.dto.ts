import { IsString, IsOptional } from "class-validator";

export class RiderUpdateRequestDTO {
  @IsOptional()
  @IsString()
  inventory_item_id: string;

  @IsOptional()
  @IsString()
  rider_type_id: string;

}
