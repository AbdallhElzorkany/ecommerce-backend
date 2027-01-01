import { Controller, HttpCode,Post } from '@nestjs/common';
import { Public } from '@nestjs/authentication';
import { ApiSecurity } from '@nestjs/swagger';
import { IncomingWebhook, VerifyWebhook } from '@nestjs/webhooks';
import type { PaymentEvent } from './payment-event.interface.js';
import { PaymentsService } from './payments.service.js';

// The signature authenticates the provider, not a token. And a provider
// delivers in bursts, from a few addresses: the per-IP limit would refuse them.
@Public()
@ApiSecurity({})
@Controller('api/v1/payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post('webhook')
  @HttpCode(200)
  @VerifyWebhook('payments')
  async receive(@IncomingWebhook() webhook: IncomingWebhook<PaymentEvent>) {
    await this.paymentsService.handleWebhook(webhook);
  }
}
