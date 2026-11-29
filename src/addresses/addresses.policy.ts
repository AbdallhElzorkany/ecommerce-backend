import { Policy, PolicyBefore } from '@nestjs/authorization';
import { UserEntity, UserRole } from '../users/entities/user.entity.js';
import { AddressEntity } from './entities/address.entity.js';

@Policy()
export class AddressesPolicy implements PolicyBefore<UserEntity> {
  before(user: UserEntity | null) {
    if (!!user && user.role !== UserRole.USER) {
      return true;
    }
  }

  create(user: UserEntity | null) {
    return !!user;
  }

  view(user: UserEntity | null, address: AddressEntity) {
    return user?.id === address.userId;
  }

  viewAllMine(user: UserEntity | null) {
    return !!user;
  }

  viewAll(_user: UserEntity | null) {
    return false;
  }

  update(user: UserEntity | null, address: AddressEntity) {
    return user?.id === address.userId;
  }

  delete(user: UserEntity | null, address: AddressEntity) {
    return user?.id === address.userId;
  }
}
// give me commit message for this file

