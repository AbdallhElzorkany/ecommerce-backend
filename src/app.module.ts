import { APP_GUARD } from '@nestjs/core';
import { Module } from '@nestjs/common';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { AuthenticationModule } from '@nestjs/authentication';
import { AuthorizationModule } from '@nestjs/authorization';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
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
import { fromTypeOrm, PostgresOutboxStore } from '@nestjs/outbox/postgres';
import { PostgresWebhookStore } from '@nestjs/webhooks/postgres';
import { OutboxModule, OutboxStorage } from '@nestjs/outbox';
import { WebhooksModule, WebhooksStorage } from '@nestjs/webhooks';
import { DataSource } from 'typeorm';
import { PaymobWebhookScheme } from './payments/payment-webhook.scheme.js';
import { AppController } from './app.controller.js';
@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    AuthenticationModule.forRootAsync(authenticationModuleOptions),
    AuthorizationModule.forRoot(authorizationModuleOptions),
    TypeOrmModule.forRootAsync(dbOptions),
    MailModule.forRootAsync(mailOptions),
    StorageModule.forRootAsync(storageOptions),
    IdempotencyModule.forRoot({
      scope: (req: { user?: UserEntity }) => req.user?.id,
    }),
    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 60,
      },
    ]),
    OutboxModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        relay: {
          enabled: config.getOrThrow<string>('OUTBOX_RELAY') === 'on',
          pollInterval: '1s',
        },
      }),
    }),
    // Receives webhooks only: this shop sends none, so it needs no webhook store.
    WebhooksModule.forRootAsync({
      outgoing: false,
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        delivery: {
          // Development only: deliver over http:// and to this machine. Without it, only
          // public https:// endpoints are accepted.
          allowHttp: true,
        },
        receivers: {
          // The provider follows Standard Webhooks: webhook-id, webhook-timestamp, webhook-signature.

          payments: {
            scheme: new PaymobWebhookScheme(),
            secret: config.getOrThrow<string>('PAYMENTS_WEBHOOK_SECRET'),
          },
        },
      }),
    }),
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
  controllers: [
    AppController,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
    {
      // Messages and inbox records in your database, in a schema of their own (nest_outbox)
      provide: PostgresOutboxStore,
      inject: [DataSource, OutboxStorage],
      useFactory: (dataSource: DataSource, outboxStorage: OutboxStorage) =>
        new PostgresOutboxStore(
          { executor: fromTypeOrm(dataSource) },
          outboxStorage,
        ),
    },
    {
      // Endpoints, deliveries and their log, in your database, in a schema of their own (nest_webhooks)
      provide: PostgresWebhookStore,
      inject: [DataSource, WebhooksStorage],
      useFactory: (dataSource: DataSource, webhooksStorage: WebhooksStorage) =>
        new PostgresWebhookStore(
          { executor: fromTypeOrm(dataSource) },
          webhooksStorage,
        ),
    },
  ],
})
export class AppModule {
}
