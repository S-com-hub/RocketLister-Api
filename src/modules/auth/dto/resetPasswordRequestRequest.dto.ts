import { IsNotEmpty } from "class-validator";

export class ResetPasswordRequestRequestDTO {

    @IsNotEmpty()
    email: string;

}