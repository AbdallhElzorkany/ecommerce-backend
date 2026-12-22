import { Injectable, NestMiddleware } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';

// Paymob sends the HMAC as a query parameter, but @nestjs/webhooks only passes
// headers and the raw body to a signature scheme. Copy it into a header so
// PaymobWebhookScheme.verify() can read it.
@Injectable()
export class PaymobHmacMiddleware implements NestMiddleware {
  use(req: Request, _res: Response, next: NextFunction) {
    const hmac = req.query['hmac'];
    if (typeof hmac === 'string') {
      req.headers['x-paymob-hmac'] = hmac;
    }
    next();
  }
}
