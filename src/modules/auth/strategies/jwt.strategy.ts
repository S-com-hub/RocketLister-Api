import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable } from '@nestjs/common';
import configuration from 'src/core/config/configuration';
import { commonConstants, jwtConstants } from '../constants/constants';
import { AccessTokenPayloadDTO } from '../dto/accessTokenPayload.dto';
import { CacheStoreService } from 'src/modules/cache-store/services/cache-store.service';
import { LoginCacheDTO } from '../dto/loginCache.dto';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private cacheService: CacheStoreService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: jwtConstants.access_token_secret,
      passReqToCallback: true
    });
  }

  async validate(request: Request, payload: any) {
    const urlByPass =request.url.split('?')[0];
    let tokens:any; 
    const accessToken: string = request.headers["authorization"].split(" ")[1];
    // if(urlByPass=="/v1/package/"||urlByPass=="/v1/package/"){
    //   if(accessToken&&payload.id){
    //     tokens = <LoginCacheDTO>await this.cacheService.get(
    //       `${commonConstants.token_cache_prefix}:${payload.id}`);
    //   }else{
    //     return { userId: null };
    //   }
    // }else{
      tokens = <LoginCacheDTO>await this.cacheService.get(
        `${commonConstants.token_cache_prefix}:${payload.id}/${configuration().app.environment}/${commonConstants.customer_login_device}:${payload.login_device}/${payload.sessionId}`);
    // }

    if (
      !tokens || 
      !tokens.accessToken ||
      !tokens.refreshToken ||
      tokens.accessToken !== accessToken
      ) {
      return null;
    }
    return { userId: payload.id };
  }
}