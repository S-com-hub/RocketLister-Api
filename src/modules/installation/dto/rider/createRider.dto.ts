import { IsString, IsNotEmpty } from "class-validator";

export class CreateRiderDTO {
  @IsNotEmpty()
  @IsString()
  inventory_item_id: string;

  @IsNotEmpty()
  @IsString()
  rider_type_id: string;

}
