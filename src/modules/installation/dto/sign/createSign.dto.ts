import { IsString, IsNotEmpty } from "class-validator";

export class CreateSignDTO {
  @IsNotEmpty()
  @IsString()
  inventory_item_id: string;

  @IsNotEmpty()
  @IsString()
  sign_type_id: string;
}
