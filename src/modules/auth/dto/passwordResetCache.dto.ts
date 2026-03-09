import { IsNotEmpty } from "class-validator";

export class PasswordResetCacheDTO {

    @IsNotEmpty()
    code: string;

    @IsNotEmpty()
    isVerified: boolean;

}