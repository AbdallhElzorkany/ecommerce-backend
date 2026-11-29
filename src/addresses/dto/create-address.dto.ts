import { IsBoolean, IsInt, IsNotEmpty, IsString, Length } from 'class-validator';

export class CreateAddressDto {
  @IsNotEmpty()
  @IsString()
  street: string;

  @Length(2, 100)
  @IsNotEmpty()
  @IsString()
  city: string;

  @Length(2, 100)
  @IsNotEmpty()
  @IsString()
  state: string;

  @Length(2, 100)
  @IsNotEmpty()
  @IsString()
  governorate: string;

  @IsNotEmpty()
  @IsInt()
  postalCode: number;

  @IsNotEmpty()
  @IsBoolean()
  isDefault: boolean;
}
