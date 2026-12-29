import { forwardRef, MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { PaymentsService } from './payments.service.js';
import { PaymentsController } from './payments.controller.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PaymentEntity } from './entities/payment.entity.js';
import { HttpClientModule } from '@nestjs/http-client';
import { OrdersModule } from '../orders/orders.module.js';
import { ConfigService } from '@nestjs/config';
import { PaymobHmacMiddleware } from './paymob-hmac.middleware.js';
import { ProductsModule } from '../products/products.module.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([PaymentEntity]),
    HttpClientModule.registerAsync({
      inject: [ConfigService],
      name: 'payments',
      useFactory: (configService: ConfigService) => ({
        baseUrl: configService.get('PAYMENTS_URL'),
      }),
    }),
    forwardRef(() => OrdersModule),
    ProductsModule
  ],
  controllers: [PaymentsController],
  providers: [PaymentsService],
  exports: [PaymentsService],
})
export class PaymentsModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(PaymobHmacMiddleware).forRoutes(PaymentsController);
  }
}
