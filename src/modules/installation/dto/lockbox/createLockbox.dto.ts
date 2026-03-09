import { IsString, IsNotEmpty, IsNumber } from "class-validator";


export class CreateLockboxDTO {
  @IsNotEmpty()
  @IsNumber()
  inventory_item_id: number;

  @IsNotEmpty()
  @IsString()
  serial_number: string;

  @IsNotEmpty()
  @IsString()
  shackle_code: string;

  @IsNotEmpty()
  @IsString()
  cbs_code: string;

  @IsNotEmpty()
  @IsString()
  type: string;

}
