import { IsNotEmpty } from "class-validator";

export class TokenResponseDTO {

    @IsNotEmpty()
    accessToken: string;

    @IsNotEmpty()
    refreshToken: string;

}