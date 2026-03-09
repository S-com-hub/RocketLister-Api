import { IsString, IsOptional } from "class-validator";
import { PostColor } from "../../enums/post_color.enums";

export class PostUpdateRequestDTO {
  @IsOptional()
  @IsString()
  inventory_item_id: string;

  @IsOptional()
  @IsString()
  post_type_id: string;

  @IsOptional()
  @IsString()
  color: PostColor;
}
