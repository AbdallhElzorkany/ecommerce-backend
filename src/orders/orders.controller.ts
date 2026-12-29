import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  ParseUUIDPipe,
} from '@nestjs/common';
import { OrdersService } from './orders.service.js';
import { Authenticate, CurrentUser } from '@nestjs/authentication';
import { UserEntity } from '../users/entities/user.entity.js';
import { CheckoutDto } from './dto/checkout.dto.js';
import { Can } from '@nestjs/authorization';
import { OrdersQueryDto } from './dto/orders-query.dto.js';
import { OrdersPolicy } from './orders.policy.js';
import { UpdateOrderDto } from './dto/update-order.dto.js';
import { Idempotent } from '@nestjs/idempotency';
import { ApiSecurity } from '@nestjs/swagger';

@ApiSecurity('bearer')
@Authenticate()
@Controller('api/v1/orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Idempotent({ required: true })
  @Can(OrdersPolicy, 'checkout')
  @Post('checkout')
  checkout(@CurrentUser() user: UserEntity, @Body() checkoutDto: CheckoutDto) {
    return this.ordersService.checkout(user, checkoutDto);
  }

  @Can(OrdersPolicy, 'viewAll')
  @Get()
  findAll(@Query() query: OrdersQueryDto) {
    return this.ordersService.findAll(query);
  }

  @Can(OrdersPolicy, 'viewMyOrders')
  @Get('my-orders')
  findMyOrders(@CurrentUser() user: UserEntity) {
    return this.ordersService.findMyOrders(user);
  }

  @Can.Anyone()
  @Get(':id')
  findOne(
    @CurrentUser() user: UserEntity,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.ordersService.findOne(id, user);
  }

  @Patch(':id')
  @Can(OrdersPolicy, 'update')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: UpdateOrderDto,
  ) {
    return this.ordersService.update(id, body);
  }

  @Patch(':id/cancel')
  @Can(OrdersPolicy, 'cancel')
  cancel(
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.ordersService.cancel(id,);
  }
}
