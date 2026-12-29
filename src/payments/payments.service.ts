import { Injectable } from '@nestjs/common';
import { UpdatePaymentDto } from './dto/update-payment.dto.js';
import { HttpClient, InjectHttpClient } from '@nestjs/http-client';
import { ConfigService } from '@nestjs/config';
import { PaymentMethod, PaymentStatus } from './entities/payment.entity.js';
import { InjectRepository } from '@nestjs/typeorm';
import { PaymentEntity } from './entities/payment.entity.js';
import { Repository } from 'typeorm';
import { Intention, IntentionItem } from './intention.interface.js';
import { OrderEntity } from '../orders/entities/order.entity.js';
import { ProductsImagesService } from '../products/products-images.service.js';

@Injectable()
export class PaymentsService {
  constructor(
    @InjectRepository(PaymentEntity)
    private readonly paymentRepository: Repository<PaymentEntity>,
    @InjectHttpClient('payments') private readonly payments: HttpClient,
    private readonly configService: ConfigService,
    private readonly productsImagesService: ProductsImagesService,
  ) {}

  public async createPayment(
    order: OrderEntity,
    paymentMethod: PaymentMethod,
    callbackRoute: string,
  ) {
    const payment = this.paymentRepository.create({
      order,
      amount: order.totalAmount * 100,
      currency: 'EGP',
      paymentMethod,
      status: PaymentStatus.PENDING,
    });
    if (paymentMethod === PaymentMethod.CASH) {
      return await this.paymentRepository.save(payment);
    }
    const paymentSecret = this.configService.getOrThrow<string>(
      'PAYMENTS_SECRET_KEY',
    );
    const paymentApiKey =
      this.configService.getOrThrow<string>('PAYMENTS_API_Key');
    const paymentIntegrationId = Number(
      this.configService.getOrThrow<string>('PAYMENTS_INTEGRATION_ID'),
    );

    const mappedItems: IntentionItem[] = await Promise.all(
      order.items.map(async (item) => ({
        name: item.product.name,
        amount: item.price * 100,
        description: item.product.description,
        quantity: item.quantity,
        image:
          (await this.productsImagesService.getSignedUrl(
            item.product.images[0]?.imageKey,
          )) || null,
      })),
    );

    const intention = await this.payments.post<Intention>('v1/intention', {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Token ${paymentSecret}`,
      },
      body: JSON.stringify({
        amount: payment.amount,
        currency: payment.currency,
        payment_methods: [paymentIntegrationId],
        billing_data: {
          first_name: order.user.fullname.split(' ')[0],
          last_name: order.user.fullname.split(' ')[1],
          email: order.user.email,
        },
        items: mappedItems,
        special_reference: order.id,
        notification_url: `${this.configService.getOrThrow<string>('APP_URL')}/api/webhooks/payments`,
        redirection_url: `${this.configService.getOrThrow<string>('FRONTEND_URL')}/${callbackRoute}`,
      }),
      retry: { attempts: 3 },
    });
    payment.paymentUrl = `https://eg.checkout.paymob.com/?publicKey=${paymentApiKey}&clientSecret=${intention.data.client_secret}`;
    const savedPayment = await this.paymentRepository.save(payment);
    return savedPayment;
  }

  findAll() {
    return `This action returns all payments`;
  }

  findOne(id: number) {
    return `This action returns a #${id} payment`;
  }

  update(id: number, updatePaymentDto: UpdatePaymentDto) {
    return `This action updates a #${id} payment`;
  }

  remove(id: number) {
    return `This action removes a #${id} payment`;
  }
}
