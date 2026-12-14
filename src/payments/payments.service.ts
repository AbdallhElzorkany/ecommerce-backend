import { Injectable } from '@nestjs/common';
import { CreatePaymentDto } from './dto/create-payment.dto.js';
import { UpdatePaymentDto } from './dto/update-payment.dto.js';
import { HttpClient, InjectHttpClient } from '@nestjs/http-client';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class PaymentsService {
  constructor(
    @InjectHttpClient('paymob') private readonly paymob: HttpClient,
    private readonly configService: ConfigService,
  ) {}

  public async create(createPaymentDto: CreatePaymentDto) {
    const paymobSecret = this.configService.getOrThrow<string>('PAYMOB_SECRET');
    const intention = await this.paymob.post('v1/intention/', {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Token ${paymobSecret}`,
      },
      body: JSON.stringify({
        amount: 1000, // amount_cents must be equal to the sum of the items amounts
        currency: 'EGP',
        payment_methods: [6103933], //Enter your integration ID as an Integar, you can list multiple integration IDs as -> "payment_methods": [integration_id_1, integration_id_2, integration_id_3], so the user can choose the payment method within the checkout page

        items: [
          {
            name: 'Item name',
            amount: 500,
            description: 'Item description',
            quantity: 1,
          },
          {
            name: 'Item name',
            amount: 500,
            description: 'Item description',
            quantity: 1,
          },
        ],
        billing_data: {
          apartment: '123',
          first_name: 'John', // First Name, Last Name, Phone number, & Email are mandatory fields within sending the intention request
          last_name: 'Doe',
          street: '123 Main St',
          building: '123',
          phone_number: '1234567890',
          city: 'Cairo',
          country: 'Egypt',
          email: 'john.doe@example.com',
          floor: '1',
          state: 'Cairo',
        },
        special_reference: 'phe4sjw11q-1122-22ss1s', // Refer to a unique or special identifier or reference associated with a transaction or order. It can be used for tracking or categorizing specific types of transactions and it returns within the transaction callback under merchant_order_id

        notification_url:
          'https://webhook.site/47822533-3652-46af-bfaf-20fe1f3469d9',
        redirection_url:
          'https://webhook.site/47822533-3652-46af-bfaf-20fe1f3469d9',
        // Redirection URL are working only with Cards and Wallets payment methods, and they override the transaction response callback sent per Integration ID
      }),
    });
    return intention.data;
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
