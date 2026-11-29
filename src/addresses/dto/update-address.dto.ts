import {
  IsBoolean,
  IsOptional,
  IsString,
  Length,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateAddressDto {
  @ApiProperty({ description: 'Street address', required: false })
  @Length(5, 150)
  @IsOptional()
  @IsString()
  street?: string;

  @ApiProperty({ description: 'City', required: false })
  @Length(2, 100)
  @IsOptional()
  @IsString()
  city?: string;

  @ApiProperty({ description: 'Governorate', required: false })
  @Length(2, 100)
  @IsOptional()
  @IsString()
  governorate?: string;

  @ApiProperty({ description: 'Postal code', required: false })
  @Length(5, 30)
  @IsOptional()
  @IsString()
  postalCode?: string;

  @ApiProperty({ description: 'Is default address', required: false })
  @IsOptional()
  @IsBoolean()
  isDefault?: boolean;
}
