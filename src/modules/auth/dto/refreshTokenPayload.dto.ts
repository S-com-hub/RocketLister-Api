import { IsNotEmpty } from "class-validator";

export class RefreshTokenPayloadDTO {

    @IsNotEmpty()
    id: number;

    @IsNotEmpty()
    login_device: string;

}