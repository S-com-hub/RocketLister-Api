import { IsString, IsNotEmpty } from "class-validator";
import { PostColor } from "../../enums/post_color.enums";

export class CreatePostDTO {
  @IsNotEmpty()
  @IsString()
  inventory_item_id: string;

  @IsNotEmpty()
  @IsString()
  post_type_id: string;

  @IsNotEmpty()
  @IsString()
  color: PostColor;
}
