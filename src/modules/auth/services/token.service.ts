import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { JwtService, JwtSignOptions } from '@nestjs/jwt';
import { commonConstants, jwtConstants, loginDevice } from '../constants/constants';
import { AccessTokenPayloadDTO } from '../dto/accessTokenPayload.dto';
import { RefreshTokenPayloadDTO } from '../dto/refreshTokenPayload.dto';
import { TokenExpiredError } from 'jsonwebtoken'
import { LoginCacheDTO } from '../dto/loginCache.dto';
import { CacheStoreService } from 'src/modules/cache-store/services/cache-store.service';
import { ResolveRefreshTokenDTO } from '../dto/resolveRefreshToken.dto';
import { LoginUserDTO } from '../dto/loginUser.dto';
import { TokenResponseDTO } from '../dto/tokenResponse.dto';
import configuration from "../../../core/config/configuration";
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';
import { v4 as uuidv4 } from 'uuid';
@Injectable()
export class TokenService {

    constructor(
        private jwtService: JwtService,
        private cacheService: CacheStoreService,
        @Inject(CACHE_MANAGER) private cacheManager: Cache,
    ) { }

    public async generateTokens(loginUser: LoginUserDTO): Promise<TokenResponseDTO> {
        const login_device = loginDevice[loginUser.login_device];
        const sessionId = uuidv4();
        const accessTokenPayload: any = {
            id: loginUser.id,
            login_device: login_device,
            sessionId
        };

        const refreshTokenPayload: any = {
            id: loginUser.id,
            login_device: login_device,
            sessionId
        };

        const tokens: TokenResponseDTO = {
            accessToken: this.generateAccessToken(accessTokenPayload),
            refreshToken: this.generateRefreshToken(refreshTokenPayload),
        };

        await this.cacheService.setCache(
            `${commonConstants.token_cache_prefix}:${loginUser.id}/${configuration().app.environment}/${commonConstants.customer_login_device}:${login_device}/${sessionId}`, tokens);
        return tokens;
    }

    private generateAccessToken(payload: AccessTokenPayloadDTO): string {
        return this.jwtService.sign(payload, {
            secret: jwtConstants.access_token_secret as JwtSignOptions['secret'],
            expiresIn: jwtConstants.access_token_expires as JwtSignOptions['expiresIn']
        });
    }

    private generateRefreshToken(payload: RefreshTokenPayloadDTO): string {
        return this.jwtService.sign(payload, {
            secret: jwtConstants.refresh_token_secret as JwtSignOptions['secret'],
            expiresIn: jwtConstants.refresh_token_expires as JwtSignOptions['expiresIn']
        });
    }

    public async createAccessTokenFromRefreshToken(refreshToken: string, loginDevice: string): Promise<string> {
        const { tokens, payload }: ResolveRefreshTokenDTO = await this.resolveRefreshToken(refreshToken, loginDevice);

        const accessTokenPayload: AccessTokenPayloadDTO = {
            id: payload.id,
            login_device: loginDevice
        };
        const accessToken: string = this.generateNewAccessToken(tokens.accessToken, accessTokenPayload);

        tokens.accessToken = accessToken;
        await this.cacheManager.set(
            `${commonConstants.token_cache_prefix}:${payload.id}/${configuration().app.environment}/${commonConstants.customer_login_device}:${loginDevice}`, tokens);

        return tokens.accessToken;
    }

    private async resolveRefreshToken(token: string, loginDevice: string): Promise<ResolveRefreshTokenDTO> {
        const { id } = <RefreshTokenPayloadDTO>await this.decodeRefreshToken(token);

        const tokens = <LoginCacheDTO>await this.cacheService.get(
            `${commonConstants.token_cache_prefix}:${id}/${configuration().app.environment}/${commonConstants.customer_login_device}:${loginDevice}`);

        if (
            !tokens ||
            !tokens.accessToken ||
            !tokens.refreshToken ||
            tokens.refreshToken !== token
        ) {
            throw new BadRequestException('Refresh token invalid');
        }

        const resolveRefreshToken: ResolveRefreshTokenDTO = {
            payload: { id, login_device: loginDevice },
            tokens: tokens
        };

        return resolveRefreshToken;
    }

    private async decodeRefreshToken(token: string): Promise<any> {
        try {
            return this.jwtService.verify(token, { secret: jwtConstants.refresh_token_secret });

        } catch (error) {
            if (error instanceof TokenExpiredError) {
                throw new BadRequestException('Refresh token expired');
            } else {
                throw new BadRequestException('Refresh token malformed');
            }
        }
    }

    private generateNewAccessToken(token: string, payload: AccessTokenPayloadDTO): string {
        try {
            this.jwtService.verify(token, { secret: jwtConstants.access_token_secret });
            return token;
        } catch (error) {
            if (error instanceof TokenExpiredError) {
                return this.generateAccessToken(payload);
            } else {
                throw new BadRequestException('Access token malformed');
            }
        }
    }

    public async clearTokens(userId: number): Promise<boolean> {
        const isCleared: number = await this.cacheService.delete(
            `${commonConstants.token_cache_prefix}:${userId}`);
        return isCleared ? true : false;
    }


}