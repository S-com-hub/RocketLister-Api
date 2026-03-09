import { IsString, IsOptional, IsNumber } from "class-validator";


export class LockboxUpdateRequestDTO {
  @IsOptional()
  @IsNumber()
  inventory_item_id: number;

  @IsOptional()
  @IsString()
  serial_number: string;

  @IsOptional()
  @IsString()
  shackle_code: string;

  @IsOptional()
  @IsString()
  cbs_code: string;

  @IsOptional()
  @IsString()
  type: string;


}
