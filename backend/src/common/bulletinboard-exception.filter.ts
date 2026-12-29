import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  Logger,
  HttpStatus,
} from '@nestjs/common';
import { Response, Request } from 'express';
import { BulletinBoardErrorCode } from './bulletinboard-error-code';
import { BulletinBoardException } from './bulletinboard-exception.class';

@Catch()
export class BulletinBoardExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(BulletinBoardExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const code = this.toCode(exception);

    const { name, status, message } = code;

    const details =
      exception instanceof BulletinBoardException
        ? exception.details
        : undefined;

    if (status >= 500) {
      this.logger.error(
        `${request.method} ${request.url}`,
        exception instanceof Error ? exception.stack : String(exception),
      );
    }

    response.status(status).json({
      success: false,
      timestamp: new Date().toISOString(),
      code: name,
      message,
      details,
    });
  }

  private toCode(
    exception: unknown,
  ): (typeof BulletinBoardErrorCode)[keyof typeof BulletinBoardErrorCode] {
    if (exception instanceof BulletinBoardException)
      return exception.businessCode;
    if (exception instanceof HttpException) {
      return exception.getStatus() === HttpStatus.NOT_FOUND
        ? BulletinBoardErrorCode.NOT_FOUND
        : BulletinBoardErrorCode.BAD_REQUEST;
    }
    return BulletinBoardErrorCode.INTERNAL_SERVER_ERROR;
  }
}
