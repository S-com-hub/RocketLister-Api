import { IsString, IsNotEmpty } from "class-validator";


export class CreatePostTypeDTO {
  @IsNotEmpty()
  @IsString()
  description: string;
}
