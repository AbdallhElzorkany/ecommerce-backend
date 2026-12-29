import { Policy, PolicyBefore } from '@nestjs/authorization';
import { UserEntity, UserRole } from '../users/entities/user.entity.js';
import { OrderResponse } from './order-response.interface.js';

@Policy()
export class OrdersPolicy implements PolicyBefore<UserEntity> {
  before(user: UserEntity | null) {
    if (!!user && user.role !== UserRole.USER) {
      return true;
    }
  }

  checkout(user: UserEntity | null) {
    return !!user;
  }

  view(user: UserEntity | null, order: OrderResponse) {
    return user?.id === order.userId;
  }

  viewMyOrders(user: UserEntity | null) {
    return !!user;
  }

  viewAll(_user: UserEntity | null) {
    return false;
  }

  update(_user: UserEntity | null) {
    return false;
  }

  cancel(_user: UserEntity | null) {
    return false;
  }
}
