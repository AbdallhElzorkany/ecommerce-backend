import { IsEnum, IsOptional, IsString, Length } from 'class-validator';
import { OrderStatus } from '../entities/order.entity.js';

export class UpdateOrderDto {
  @IsEnum(OrderStatus)
  @IsOptional()
  status?: OrderStatus;

  @Length(0, 500)
  @IsOptional()
  @IsString()
  notes?: string;
}
