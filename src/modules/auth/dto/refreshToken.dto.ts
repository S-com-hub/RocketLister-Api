import { IsNotEmpty } from "class-validator";

export class RefreshTokenDTO {

    @IsNotEmpty()
    userId: number;

    @IsNotEmpty()
    deviceId: number;

    @IsNotEmpty()
    refreshToken: string;

    @IsNotEmpty()
    isRevoked: string;

    @IsNotEmpty()
    expires: Date;

}