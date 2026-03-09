import { ExceptionFilter, ArgumentsHost, Catch, UnauthorizedException, BadRequestException, NotFoundException, InternalServerErrorException, HttpException, HttpStatus } from '@nestjs/common';
import { IResponse } from '../interface/response.interface';
import { ValidationException } from '../validation/validation.exception';

type ExceptionType = ValidationException |
UnauthorizedException |
BadRequestException |
NotFoundException |
InternalServerErrorException |
HttpException

/**
 * Custom filter for catch errors globally
 */
@Catch()
export class FormatExceptionFilter implements ExceptionFilter {
  catch(exception: ExceptionType, host: ArgumentsHost) {  
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();

    const statusCode = exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;
    let message: any = exception.message ? exception.message : exception;  
    const exeptionResponse: any =  exception.getResponse();

    if (exception instanceof ValidationException) {
      message = exception.validationErrors.join(', ');
    }

    const responseBody: IResponse = {
      status: {
        statusCode: statusCode,
        message: message
      }
    };    
    
    if (exeptionResponse.data) {
      responseBody.data = exeptionResponse.data;
    }

    return response.status(statusCode).json(responseBody);
  }
} // class
