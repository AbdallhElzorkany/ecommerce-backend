import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { ClassSerializerInterceptor, Module } from '@nestjs/common';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { AuthenticationModule } from '@nestjs/authentication';
import { AuthorizationModule } from '@nestjs/authorization';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { MailModule } from '@nestjs/mail';
import { StorageModule } from '@nestjs/storage';
import { IdempotencyModule } from '@nestjs/idempotency';
import { AuthModule } from './auth/auth.module.js';
import { UsersModule } from './users/users.module.js';
import { dbOptions } from './config/db/db.config.js';
import {
  authenticationModuleOptions,
  authorizationModuleOptions,
} from './config/auth.config.js';
import { mailOptions } from './config/mail.config.js';
import { CategoriesModule } from './categories/categories.module.js';
import { ProductsModule } from './products/products.module.js';
import { ReviewsModule } from './reviews/reviews.module.js';
import { CartModule } from './cart/cart.module.js';
import { AddressesModule } from './addresses/addresses.module.js';
import { storageOptions } from './config/storage.config.js';
import { UserEntity } from './users/entities/user.entity.js';
import { OrdersModule } from './orders/orders.module.js';
import { PaymentsModule } from './payments/payments.module.js';
@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    AuthenticationModule.forRootAsync(authenticationModuleOptions),
    AuthorizationModule.forRoot(authorizationModuleOptions),
    TypeOrmModule.forRootAsync(dbOptions),
    MailModule.forRootAsync(mailOptions),
    StorageModule.forRootAsync(storageOptions),

    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 60,
      },
    ]),
    AuthModule,
    UsersModule,
    CategoriesModule,
    ProductsModule,
    ReviewsModule,
    CartModule,
    AddressesModule,
    OrdersModule,
    PaymentsModule,
  ],
  controllers: [],
  providers: [
    {
      provide: APP_INTERCEPTOR,
      useClass: ClassSerializerInterceptor,
    },
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
