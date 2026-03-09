import {ExecutionContext, Injectable, UnauthorizedException} from '@nestjs/common';
import {AuthGuard} from '@nestjs/passport';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt')  {

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const request = context.switchToHttp().getRequest();
        try {
            return (await super.canActivate(context)) as boolean ;
        } catch (error) {
            if(error.status === 401){
                if(request._parsedUrl.pathname=="/v1/package/"){
                    return true
                }else if(request._parsedUrl.pathname=="/v1/product"){
                    return true
                }else if(request._parsedUrl.pathname.includes("/v1/product/zipcode-price/")){
                    return true
                }else{
                    throw new UnauthorizedException()
                }
            }
        }
    }
}
