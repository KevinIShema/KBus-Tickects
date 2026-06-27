import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus
} from "@nestjs/common";
import { Request, Response } from "express";
import { LoggerUtil } from "../../utils/logger";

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

    // Log the exception to Winston
    LoggerUtil.error(
      `HTTP ${status} [${request.method}] ${request.url} - Exception: ${
        exception instanceof Error ? exception.stack : JSON.stringify(message)
      }`
    );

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
