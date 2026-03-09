import { IsNotEmpty } from "class-validator";

export class UpdatePasswordRequestDTO {

    @IsNotEmpty()
    old_password: string;

    @IsNotEmpty()
    new_password: string;
    
    user_name: string;
}
