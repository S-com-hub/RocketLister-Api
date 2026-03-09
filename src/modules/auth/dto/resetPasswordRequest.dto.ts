import { IsNotEmpty, IsOptional } from "class-validator";

export class ResetPasswordRequestDTO {

    @IsNotEmpty()
    email: string;

    @IsNotEmpty()
    newPassword: string;

    @IsNotEmpty()
    userId:number;

    @IsOptional()
    userType: string;
}