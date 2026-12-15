import { IsEnum, IsOptional, IsString, Length } from 'class-validator';
import { OrderStatus } from '../entities/order.entity.js';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateOrderDto {
  @ApiProperty({
    enum: OrderStatus,
    example: OrderStatus.PENDING,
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
