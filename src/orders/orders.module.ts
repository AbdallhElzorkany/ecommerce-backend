import { Module } from '@nestjs/common';
import { OrdersService } from './orders.service.js';
import { OrdersController } from './orders.controller.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OrderEntity } from './entities/order.entity.js';
import { OrderItemEntity } from './entities/order-item.entity.js';
import { CartModule } from '../cart/cart.module.js';
import { AddressesModule } from '../addresses/addresses.module.js';

@Module({
  imports: [TypeOrmModule.forFeature([OrderEntity, OrderItemEntity]),CartModule,AddressesModule],
  controllers: [OrdersController],
  providers: [OrdersService],
})
export class OrdersModule {}
