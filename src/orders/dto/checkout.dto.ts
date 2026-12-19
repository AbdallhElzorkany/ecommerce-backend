import {
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  Length,
} from 'class-validator';
import { PaymentMethod } from '../../payments/entities/payment.entity.js';
import { ApiProperty } from '@nestjs/swagger';

export class CheckoutDto {
  @ApiProperty({
    enum: PaymentMethod,
    example: PaymentMethod.CASH,
  })
  @IsNotEmpty()
  @IsEnum(PaymentMethod)
  paymentMethod: PaymentMethod;

  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsNotEmpty()
  @IsUUID()
  addressId: string;

  @ApiProperty({
    example: 'orders/:id',
  })
  @IsNotEmpty()
  @IsString()
  callbackRoute: string;

  @ApiProperty({
    example: 'Order notes',
  })
  @Length(0, 500)
  @IsOptional()
  @IsString()
  notes?: string;
}
