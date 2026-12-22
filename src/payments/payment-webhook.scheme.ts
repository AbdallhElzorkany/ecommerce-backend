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
    console.log('request', request);
    const body = request.rawBody.toString('utf8');
    const data = JSON.parse(body) as PaymentEvent;
    const obj = data.obj;
    const str = this.HMAC_FIELDS.map((f) =>
      this.hmacValue(this.readPath(obj, f)),
    ).join('');
    const digest = createHmac('sha512', keys[0]).update(str).digest('hex');
    const expected = Buffer.from(digest, 'hex');
    const hmac = request.headers['x-paymob-hmac'];
    const received = Buffer.from(
      String(Array.isArray(hmac) ? hmac[0] : hmac ?? ''),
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
    return payload.obj.id.toString();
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
