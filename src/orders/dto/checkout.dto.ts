import { IsEnum, IsNotEmpty, IsOptional, IsString, IsUUID, Length } from 'class-validator';
import { PaymentMethod } from '../../payments/entities/payment.entity.js';

export class CheckoutDto {
  @IsNotEmpty()
  @IsEnum(PaymentMethod)
  paymentMethod: PaymentMethod;

  @IsNotEmpty()
  @IsUUID()
  addressId: string;

  @Length(0, 500)
  @IsOptional()
  @IsString()
  notes?: string;
}
