
import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { IResponse } from '../interface/response.interface';

@Injectable()
export class FormatResponseInterceptor<T> implements NestInterceptor<T, IResponse> {
    intercept(context: ExecutionContext, next: CallHandler): Observable<IResponse> {
        return next.handle().pipe(map(data => {            
            return {
                status: {
                    statusCode: context.switchToHttp().getResponse().statusCode,
                    message: "Success"
                },
                data: data
            };
        }));
    }
}
