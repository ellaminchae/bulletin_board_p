import { ArgumentsHost, Catch, ExceptionFilter, HttpException, Logger, HttpStatus } from "@nestjs/common";
import { Response, Request } from "express";
import { BulletinBoardErrorCode, BulletinBoardErrorCodeKey } from "./bulletinboard-error-code";
import { BulletinBoardException } from "./bulletinboard-exception.class";

@Catch()
export class BulletinBoardExceptionFilter implements ExceptionFilter {
    private readonly logger = new Logger(BulletinBoardExceptionFilter.name);
    
    catch(exception: unknown, host:ArgumentsHost) {
        const ctx = host.switchToHttp();
        const response = ctx.getResponse<Response>();
        const request = ctx.getRequest<Request>();

        const code = this.toCode(exception);

        const { status, message } = BulletinBoardErrorCode[code];

        if (status >= 500) {
            this.logger.error(
                `${request.method} ${request.url}`,
                exception instanceof Error ? exception.stack : String(exception)
            );
        }

        response.status(status).json(
            { 
                success: false, 
                timestamp: new Date().toISOString(),
                code, 
                message, 
            }
        );
    }

    private toCode(exception: unknown): BulletinBoardErrorCodeKey {
        if (exception instanceof BulletinBoardException) return exception.businessCode;
        if (exception instanceof HttpException) {
            return exception.getStatus() === HttpStatus.NOT_FOUND ? 'NOT_FOUND' : 'BAD_REQUEST';
        }
        return 'INTERNAL_SERVER_ERROR';
    }
}