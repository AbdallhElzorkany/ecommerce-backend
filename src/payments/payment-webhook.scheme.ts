import {
  WebhookHeaders,
  WebhookSignatureCheck,
  WebhookSignatureScheme,
  WebhookSignedRequest,
} from '@nestjs/webhooks';
import { PaymentEvent } from './payment-event.interface.js';
import { createHmac } from 'node:crypto';

export class PaymobWebhookScheme extends WebhookSignatureScheme {
  private readonly HMAC_FIELDS = [
    'amount_cents',
    'created_at',
    'currency',
    'error_occured',
    'has_parent_transaction',
    'id',
    'integration_id',
    'is_3d_secure',
    'is_auth',
    'is_capture',
    'is_refunded',
    'is_standalone_payment',
    'is_voided',
    'order.id',
    'owner',
    'pending',
    'source_data.pan',
    'source_data.sub_type',
    'source_data.type',
    'success',
  ];
  constructor() {
    super();
  }

  verify(
    request: WebhookSignedRequest,
    keys: readonly Buffer[],
  ): WebhookSignatureCheck {
    const body = request.rawBody.toString();
    console.log('headers', request.headers);
    console.log('body', body);
    const data = JSON.parse(body) as PaymentEvent;
    if (!data) {
      return {
        valid: false,
        reason: 'invalid-payload',
        detail: 'Payload is not a valid object',
      };
    }
    const obj = data.obj;
    const str = this.HMAC_FIELDS.map((f) =>
      this.hmacValue(this.readPath(obj, f)),
    ).join('');
    const digest = createHmac('sha512', keys[0]).update(str).digest('hex');
    const expected = Buffer.from(digest, 'hex');
    const hmac = request.headers['x-paymob-hmac'];
    if (
      !hmac ||
      (Array.isArray(hmac) && hmac.length === 0) ||
      hmac === '' ||
      hmac === undefined
    ) {
      return {
        valid: false,
        reason: 'missing-header',
        detail: 'Missing x-paymob-hmac header',
      };
    }
    const received = Buffer.from(
      String(Array.isArray(hmac) ? hmac[0] : (hmac ?? '')),
      'hex',
    );
    if (WebhookSignatureScheme.matches(expected, [received])) {
      return { valid: true };
    }
    return {
      valid: false,
      reason: 'invalid-signature',
      detail: 'HMAC mismatch',
    };
  }

  idFromPayload?(
    payload: PaymentEvent,
    headers: WebhookHeaders,
  ): string | undefined {
    const { obj } = payload;
    return `${obj.id}:${obj.is_voided}:${obj.is_refunded}:${obj.order?.payment_status}:${obj.order?.merchant_order_id}`;
  }

  readPath(obj: PaymentEvent['obj'], path: string) {
    return path
      .split('.')
      .reduce(
        (cur, part) =>
          cur && typeof cur === 'object' ? (cur as any)[part] : undefined,
        obj,
      );
  }
  hmacValue(value: any) {
    if (value === null || value === undefined) return '';
    if (typeof value === 'boolean') return value ? 'true' : 'false';
    return String(value);
  }
}
