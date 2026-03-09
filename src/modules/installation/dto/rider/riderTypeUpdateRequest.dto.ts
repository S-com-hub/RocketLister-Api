import { IsString, IsOptional } from "class-validator";

export class RiderTypeUpdateRequestDTO {
  @IsOptional()
  @IsString()
  customer_id: string;

  @IsOptional()
  @IsString()
  description: string;

}
