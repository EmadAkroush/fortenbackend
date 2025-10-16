import { Injectable, Logger, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import * as _ from 'lodash'
@Injectable()
export class RequestLoggerMiddleware implements NestMiddleware {
  private readonly logger = new Logger();

  use(req: Request, res: Response, next: NextFunction) {
    res.on('finish', () => {
      const statusCode = res.statusCode;
      if (statusCode === 404 || statusCode === 405 || statusCode===500) {
        this.logger.error(`[${req.method}] ${req.url} - ${statusCode}`,_.pick(req, ["body", "user", "query", "params"]));
      }
      if(statusCode === 401 || statusCode===400){
        this.logger.warn(`[${req.method}] ${req.url} - ${statusCode}`,_.pick(req, ["body", "user", "query", "params"]));
      }
    });
    next();
  }
}