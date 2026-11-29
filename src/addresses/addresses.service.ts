import { Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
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

  /**
   * Creates a new address for the given user
   * @param createAddressDto The address data to create
   * @param user The user to create the address for
   * @returns The created address
   */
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

  /**
   * Makes the given address the default address for the given user
   * @param userId The user ID
   * @param addressId The address ID
   * @returns The result of the update operation
   */
  private async makeDefault(userId: string, addressId: string) {
    const result = await this.addressRepository.update(
      { userId, id: Not(addressId) },
      { isDefault: false },
    );
    return result;
  }

  /**
   * Finds all addresses for the given user
   * @param user The user to find addresses for
   * @returns The addresses
   */
  public async findMyAddresses(user: UserEntity) {
    return await this.addressRepository.find({ where: { userId: user.id } });
  }

  /**
   * Finds all addresses with optional filtering
   * @param query The query parameters
   * @returns The addresses
   */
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
    const addresses = await this.addressRepository.find(options);
    const total = await this.addressRepository.count({ where: options.where });
    return { page, totalPages: Math.ceil(total / limit), total, addresses };
  }

  /**
   * Finds a single address by ID
   * @param id The address ID
   * @param user The user to authorize
   * @returns The address
   */
  public async findOne(id: string, user: UserEntity) {
    const address = await this.addressRepository.findOne({ where: { id } });
    if (!address) {
      throw new NotFoundException('Address not found');
    }
    await this.authorizationService.authorize(
      AddressesPolicy,
      'view',
      user,
      address,
    );
    return address;
  }

  /**
   * Updates an address
   * @param id The address ID
   * @param updateAddressDto The update data
   * @param user The user to authorize
   * @returns The updated address
   */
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

  /**
   * Removes an address
   * @param id The address ID
   * @param user The user to authorize
   * @returns The removed address
   */
  async remove(id: string, user: UserEntity) {
    const address = await this.findOne(id, user);
    await this.authorizationService.authorize(
      AddressesPolicy,
      'delete',
      user,
      address,
    );
    return await this.addressRepository.remove(address);
  }
}
