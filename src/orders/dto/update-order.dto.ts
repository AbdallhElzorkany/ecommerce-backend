import { IsEnum, IsOptional, IsString, Length } from 'class-validator';
import { OrderStatus } from '../entities/order.entity.js';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateOrderDto {
  @ApiProperty({
    enum: OrderStatus,
    example: OrderStatus.PENDING,
    description:
      'Order status (cannot be cancelled through this endpoint, use cancel endpoint instead). Valid transitions: PENDING->CONFIRMED, CONFIRMED->SHIPPED, SHIPPED->DELIVERED',
  })
  @IsEnum(OrderStatus)
  @IsOptional()
  status?: OrderStatus;

  @ApiProperty({
    example: 'Order notes',
  })
  @Length(0, 500)
  @IsOptional()
  @IsString()
  notes?: string;
}
