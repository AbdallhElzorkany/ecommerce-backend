import { Policy, PolicyBefore } from '@nestjs/authorization';
import { UserEntity, UserRole } from '../users/entities/user.entity.js';

@Policy()
export class ProductsImagesPolicy implements PolicyBefore<UserEntity> {
  before(user: UserEntity | null) {
    if (user?.role === UserRole.ADMIN || user?.role === UserRole.STAFF) {
      return true;
    }
  }

  upload(_user: UserEntity | null) {
    return false;
  }

  serve(_user: UserEntity | null) {
    return true;
  }

  delete(_user: UserEntity | null) {
    return false;
  }
}
