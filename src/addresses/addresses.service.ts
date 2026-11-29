import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { CreateAddressDto } from './dto/create-address.dto.js';
import { UpdateAddressDto } from './dto/update-address.dto.js';
import { UserEntity } from '../users/entities/user.entity.js';
import { InjectRepository } from '@nestjs/typeorm';
import { AddressEntity } from './entities/address.entity.js';
import { FindManyOptions, Not, Repository } from 'typeorm';
import { AddressesQueryDto } from './dto/addresses-query.dto.js';
import { AuthorizationService } from '@nestjs/authorization';
import { AddressesPolicy } from './addresses.policy.js';

@Injectable()
export class AddressesService {
  constructor(
    @InjectRepository(AddressEntity)
    private readonly addressRepository: Repository<AddressEntity>,
    private readonly authorizationService: AuthorizationService,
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

  public async findMyAddresses(user: UserEntity) {
    return await this.addressRepository.find({ where: { userId: user.id } });
  }

  public async findAll(query: AddressesQueryDto) {
    const {
      page = 1,
      limit = 10,
      userId,
      sortBy = 'createdAt',
      sortOrder = 'DESC',
    } = query;
    const options: FindManyOptions<AddressEntity> = {
      where: userId ? { userId } : {},
      skip: (page - 1) * limit,
      take: limit,
      order: {
        [sortBy]: sortOrder,
      },
    };
    return await this.addressRepository.find(options);
  }

  public async findOne(id: string, user: UserEntity) {
    const address = await this.addressRepository.findOne({ where: { id } });
    await this.authorizationService.authorize(
      AddressesPolicy,
      'view',
      user,
      address!,
    );
    if (!address) {
      throw new InternalServerErrorException('Address not found');
    }
    return address;
  }

  public async update(
    id: string,
    updateAddressDto: UpdateAddressDto,
    user: UserEntity,
  ) {
    const foundAddress = await this.findOne(id, user);
    await this.authorizationService.authorize(
      AddressesPolicy,
      'update',
      user,
      foundAddress,
    );
    if (updateAddressDto.isDefault === true) {
      await this.makeDefault(foundAddress.userId, foundAddress.id);
    }
    return await this.addressRepository.save({
      ...foundAddress,
      street: updateAddressDto.street ?? foundAddress.street,
      city: updateAddressDto.city ?? foundAddress.city,
      governorate: updateAddressDto.governorate ?? foundAddress.governorate,
      postalCode: updateAddressDto.postalCode ?? foundAddress.postalCode,
      isDefault: updateAddressDto.isDefault ?? foundAddress.isDefault,
    });
  }

  remove(id: number) {
    return `This action removes a #${id} address`;
  }
}
