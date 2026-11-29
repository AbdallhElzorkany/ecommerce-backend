import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean,  IsNotEmpty, IsString, Length } from 'class-validator';

export class CreateAddressDto {
  @ApiProperty({ description: 'Street address' })
  @Length(5, 150)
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
  @Length(5, 30)
  @IsNotEmpty()
  @IsString()
  postalCode: string;

  @ApiProperty({ description: 'Is default address' })
  @IsNotEmpty()
  @IsBoolean()
  isDefault: boolean;
}
