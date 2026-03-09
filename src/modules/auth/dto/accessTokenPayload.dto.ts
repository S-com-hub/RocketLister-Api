import { IsNotEmpty } from "class-validator";

export class AccessTokenPayloadDTO {

    @IsNotEmpty()
    id: number;

    @IsNotEmpty()
    login_device: string;
}