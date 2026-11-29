import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsInt, IsNotEmpty, IsString, Length } from 'class-validator';

export class CreateAddressDto {
  @ApiProperty({ description: 'Street address' })
  @IsNotEmpty()
  @IsString()
  street: string;

  @ApiProperty({ description: 'City' })
  @Length(2, 100)
  @IsNotEmpty()
  @IsString()
  city: string;

  @ApiProperty({ description: 'Governorate' })
  @Length(2, 100)
  @IsNotEmpty()
  @IsString()
  governorate: string;

  @ApiProperty({ description: 'Postal code' })
  @IsNotEmpty()
  @IsInt()
  postalCode: number;

  @ApiProperty({ description: 'Is default address' })
  @IsNotEmpty()
  @IsBoolean()
  isDefault: boolean;
}
