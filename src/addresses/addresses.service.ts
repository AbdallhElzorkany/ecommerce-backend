import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { CreateAddressDto } from './dto/create-address.dto.js';
import { UpdateAddressDto } from './dto/update-address.dto.js';
import { UserEntity } from '../users/entities/user.entity.js';
import { InjectRepository } from '@nestjs/typeorm';
import { AddressEntity } from './entities/address.entity.js';
import { Not, Repository } from 'typeorm';

@Injectable()
export class AddressesService {
  constructor(
    @InjectRepository(AddressEntity)
    private readonly addressRepository: Repository<AddressEntity>,
  ) {}
  public async create(createAddressDto: CreateAddressDto, user: UserEntity) {
    const address = this.addressRepository.create({
      ...createAddressDto,
      user,
    });
    const { user: _, ...savedAddress } =
      await this.addressRepository.save(address);
    if (createAddressDto.isDefault === true) {
      await this.makeDefault(user.id, savedAddress.id);
    }
    return savedAddress;
  }

  private async makeDefault(userId: string, addressId: string) {
    const result = await this.addressRepository.update(
      { userId, id: Not(addressId) },
      { isDefault: false },
    );
    return result;
  }

  findMyAddresses(user: UserEntity) {
    return this.addressRepository.find({ where: { userId: user.id } });
  }

  findAll() {
    return `This action returns all addresses`;
  }

  findOne(id: number) {
    return `This action returns a #${id} address`;
  }

  update(id: number, updateAddressDto: UpdateAddressDto) {
    return `This action updates a #${id} address`;
  }

  remove(id: number) {
    return `This action removes a #${id} address`;
  }
}
// give me commit message
// feat: implement address management endpoints with validation and default address handling
