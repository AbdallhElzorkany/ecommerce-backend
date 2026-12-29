import { Module } from '@nestjs/common';
import { OrdersService } from './orders.service.js';
import { OrdersController } from './orders.controller.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OrderEntity } from './entities/order.entity.js';
import { OrderItemEntity } from './entities/order-item.entity.js';
import { CartModule } from '../cart/cart.module.js';
import { AddressesModule } from '../addresses/addresses.module.js';
import { IdempotencyKeyEntity } from './entities/idempotency-key.entity.js';
import { TypeOrmIdempotencyStore } from './providers/idempotency.store.js';
import { PaymentsModule } from '../payments/payments.module.js';
import { ProductsModule } from '../products/products.module.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      OrderEntity,
      OrderItemEntity,
      IdempotencyKeyEntity,
    ]),
    CartModule,
    AddressesModule,
    PaymentsModule,
    ProductsModule,
  ],
  controllers: [OrdersController],
  providers: [OrdersService, TypeOrmIdempotencyStore],
  exports: [OrdersService],
})
export class OrdersModule {}
