import { Injectable, Logger, NestMiddleware } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';

@Injectable()
export class BulletinBoardMiddleware implements NestMiddleware {
  private readonly logger = new Logger('HTTP');

  use(req: Request, res: Response, next: NextFunction): void {
    const startedAt = Date.now();

    res.on('finish', () => {
      const ms = Date.now() - startedAt;
      const who = `${req.ip} ${req.get('user-agent')}`;
      const what = `${req.method} ${req.originalUrl}`;
      const status = res.statusCode;

      const line = `${what} ${status} ${ms}ms - ${who}`;

      // ⑧ status에 따라 나눠 찍기: 500 이상 error, 400 이상 warn, 나머지 log
      //    (this.logger.error / warn / log 중 하나에 line을 넣기)
      if (status >= 500) {
        this.logger.error(line);
      } else if (status >= 400) {
        this.logger.warn(line);
      } else {
        this.logger.log(line);
      }
    });

    next();
  }
}
