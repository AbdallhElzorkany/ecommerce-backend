import { forwardRef, Module } from '@nestjs/common';
import { PaymentsService } from './payments.service.js';
import { PaymentsController } from './payments.controller.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PaymentEntity } from './entities/payment.entity.js';
import { HttpClientModule } from '@nestjs/http-client';
import { OrdersModule } from '../orders/orders.module.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([PaymentEntity]),
    HttpClientModule.register({
      name: 'paymob',
      baseUrl: 'https://accept.paymob.com/',
    }),
    forwardRef(() => OrdersModule),
  ],
  controllers: [PaymentsController],
  providers: [PaymentsService],
  exports: [PaymentsService],
})
export class PaymentsModule {}
