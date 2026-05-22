import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus
} from "@nestjs/common";
import { Request, Response } from "express";

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    const exceptionResponse =
      exception instanceof HttpException
        ? exception.getResponse()
        : null;

    const message =
      typeof exceptionResponse === "object" && exceptionResponse !== null
        ? exceptionResponse
        : {
            message:
              exception instanceof Error
                ? exception.message
                : "Internal server error"
          };

    response.status(status).json({
      success: false,
      statusCode: status,
      path: request.url,
      method: request.method,
      error: message,
      timestamp: new Date().toISOString()
    });
  }
}
