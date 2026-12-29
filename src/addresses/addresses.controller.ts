import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  ParseUUIDPipe,
} from '@nestjs/common';
import { AddressesService } from './addresses.service.js';
import { CreateAddressDto } from './dto/create-address.dto.js';
import { UpdateAddressDto } from './dto/update-address.dto.js';
import { Authenticate, CurrentUser } from '@nestjs/authentication';
import { AddressesPolicy } from './addresses.policy.js';
import { Can } from '@nestjs/authorization';
import { UserEntity } from '../users/entities/user.entity.js';
import { ApiSecurity } from '@nestjs/swagger';
import { AddressesQueryDto } from './dto/addresses-query.dto.js';

@ApiSecurity('bearer')
@Authenticate()
@Controller('api/v1/addresses')
export class AddressesController {
  constructor(private readonly addressesService: AddressesService) {}

  @Can(AddressesPolicy, 'create')
  @Post()
  create(
    @CurrentUser() user: UserEntity,
    @Body() createAddressDto: CreateAddressDto,
  ) {
    return this.addressesService.create(createAddressDto, user);
  }

  @Can(AddressesPolicy, 'viewMyAddresses')
  @Get('my-addresses')
  findMyAddresses(@CurrentUser() user: UserEntity) {
    return this.addressesService.findMyAddresses(user);
  }

  @Can(AddressesPolicy, 'viewAll')
  @Get()
  findAll(@Query() query: AddressesQueryDto) {
    return this.addressesService.findAll(query);
  }

  @Can.Anyone()
  @Get(':id')
  findOne(
    @CurrentUser() user: UserEntity,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.addressesService.findOne(id, user);
  }

  @Can.Anyone()
  @Patch(':id')
  update(
    @CurrentUser() user: UserEntity,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateAddressDto: UpdateAddressDto,
  ) {
    return this.addressesService.update(id, updateAddressDto, user);
  }

  @Can.Anyone()
  @Delete(':id')
  remove(
    @CurrentUser() user: UserEntity,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.addressesService.remove(id, user);
  }
}
