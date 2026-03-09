import { IsString, IsNotEmpty } from "class-validator";

export class CreateSignTypeDTO {
  @IsNotEmpty()
  @IsString()
  inventory_item_id: string;

  @IsNotEmpty()
  @IsString()
  sign_type_id: string;

}
