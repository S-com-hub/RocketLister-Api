import { IsNotEmpty } from "class-validator";
import { LoginCacheDTO } from "./loginCache.dto";
import { RefreshTokenPayloadDTO } from "./refreshTokenPayload.dto";

export class ResolveRefreshTokenDTO {

    @IsNotEmpty()
    payload: RefreshTokenPayloadDTO;

    @IsNotEmpty()
    tokens: LoginCacheDTO;

}