import { IsNotEmpty } from "class-validator";

export class LoginCacheDTO {

    @IsNotEmpty()
    accessToken: string;

    @IsNotEmpty()
    refreshToken: string;

}