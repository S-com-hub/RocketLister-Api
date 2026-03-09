import { IsString, IsOptional } from "class-validator";

export class SignTypeUpdateRequestDTO {
  @IsOptional()
  @IsString()
  sign_type_id: string;

  @IsOptional()
  @IsString()
  inventory_item_id: string;

}
