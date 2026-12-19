import { forwardRef, Inject, Injectable } from '@nestjs/common';
import { UpdatePaymentDto } from './dto/update-payment.dto.js';
import { HttpClient, InjectHttpClient } from '@nestjs/http-client';
import { ConfigService } from '@nestjs/config';
import { OrdersService } from '../orders/orders.service.js';
import { PaymentMethod, PaymentStatus } from './entities/payment.entity.js';
import { InjectRepository } from '@nestjs/typeorm';
import { PaymentEntity } from './entities/payment.entity.js';
import { Repository } from 'typeorm';
import { Intention, IntentionItem } from './intention.interface.js';
import { OrderEntity } from '../orders/entities/order.entity.js';

@Injectable()
export class PaymentsService {
  constructor(
    @InjectRepository(PaymentEntity)
    private readonly paymentRepository: Repository<PaymentEntity>,
    @InjectHttpClient('paymob') private readonly paymob: HttpClient,
    private readonly configService: ConfigService,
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
    const paymobSecret =
      this.configService.getOrThrow<string>('PAYMOB_SECRET_KEY');
    const paymobApiKey =
      this.configService.getOrThrow<string>('PAYMOB_API_Key');
    const paymobIntegrationId = Number(
      this.configService.getOrThrow<string>('PAYMOB_INTEGRATION_ID')
    );

    const mappedItems: IntentionItem[] = order.items.map((item) => ({
      name: item.product.name,
      amount: item.price * 100,
      description: item.product.description,
      quantity: item.quantity,
      image: item.product.images[0]?.imageUrl || null,
    }));

    const intention = await this.paymob.post<Intention>('v1/intention', {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Token ${paymobSecret}`,
      },
      body: JSON.stringify({
        amount: payment.amount,
        currency: payment.currency,
        payment_methods: [paymobIntegrationId],
        billing_data: {
          first_name: order.user.fullname.split(' ')[0],
          last_name: order.user.fullname.split(' ')[1],
          email: order.user.email,
        },
        items: mappedItems,
        special_reference: order.id,
        notification_url:
          'https://webhook.site/47822533-3652-46af-bfaf-20fe1f3469d9',
        redirection_url: `${this.configService.getOrThrow<string>('APP_URL')}/${callbackRoute}`,
      }),
      retry: { attempts: 3 },
    });
    payment.paymentUrl = `https://eg.checkout.paymob.com/?publicKey=${paymobApiKey}&clientSecret=${intention.data.client_secret}`;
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
