import { IsString, IsNotEmpty } from "class-validator";

export class CreateRiderTypeDTO {
  @IsNotEmpty()
  @IsString()
  customer_id: string;

  @IsNotEmpty()
  @IsString()
  description: string;

}
