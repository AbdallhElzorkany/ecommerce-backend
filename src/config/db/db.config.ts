import { TypeOrmModuleAsyncOptions } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';
import { UserEntity } from '../../users/entities/user.entity.js';
import { RefreshTokenEntity } from '../../auth/entities/refresh-token.entity.js';
import { EmailTokenEntity } from '../../auth/entities/email-token.entity.js';
import { CategoryEntity } from '../../categories/entities/category.entity.js';
import { ProductEntity } from '../../products/entities/product.entity.js';
import { ReviewEntity } from '../../reviews/entities/review.entity.js';
import { CartEntity } from '../../cart/entities/cart.entity.js';
import { CartItemEntity } from '../../cart/entities/cart-item.entity.js';
import { AddressEntity } from '../../addresses/entities/address.entity.js';
import { ProductImageEntity } from '../../products/entities/product-image.entity.js';
import { OrderEntity } from '../../orders/entities/order.entity.js';
import { OrderItemEntity } from '../../orders/entities/order-item.entity.js';
import { PaymentEntity } from '../../payments/entities/payment.entity.js';
import { IdempotencyKeyEntity } from '../../orders/entities/idempotency-key.entity.js';
import { SessionEntity } from '../../auth/entities/session.entity.js';

export const dbOptions: TypeOrmModuleAsyncOptions = {
  inject: [ConfigService],
  useFactory(config: ConfigService) {
    const dbURL = config.getOrThrow<string>('DB_URL');
    return {
      type: 'postgres',
      url: dbURL,
      entities: [
        UserEntity,
        RefreshTokenEntity,
        SessionEntity,
        EmailTokenEntity,
        CategoryEntity,
        ProductEntity,
        ProductImageEntity,
        ReviewEntity,
        CartEntity,
        CartItemEntity,
        AddressEntity,
        OrderEntity,
        OrderItemEntity,
        PaymentEntity,
        IdempotencyKeyEntity,
      ],
      synchronize: true,
    };
  },
};
