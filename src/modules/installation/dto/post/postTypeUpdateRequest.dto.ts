import { IsString, IsOptional } from "class-validator";

export class PostTypeUpdateRequestDTO {
  @IsOptional()
  @IsString()
  description: string;
}
