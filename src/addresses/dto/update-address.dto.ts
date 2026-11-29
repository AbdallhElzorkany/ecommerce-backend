import {
  IsBoolean,
  IsInt,
  IsOptional,
  IsString,
  Length,
} from 'class-validator';

export class UpdateAddressDto {
  @IsOptional()
  @IsString()
  street?: string;

  @Length(2, 100)
  @IsOptional()
  @IsString()
  city?: string;

  @Length(2, 100)
  @IsOptional()
  @IsString()
  state?: string;

  @Length(2, 100)
  @IsOptional()
  @IsString()
  governorate?: string;

  @IsOptional()
  @IsInt()
  postalCode?: number;

  @IsOptional()
  @IsBoolean()
  isDefault?: boolean;
}
