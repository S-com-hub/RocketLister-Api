import { IsNotEmpty, IsOptional } from "class-validator";

export class ResetPasswordVerifyRequestDTO {

    
    email: string;

    @IsNotEmpty()
    verificationCode: string;

    @IsNotEmpty()
    userId: string;

    @IsOptional()
    userType: string;
}