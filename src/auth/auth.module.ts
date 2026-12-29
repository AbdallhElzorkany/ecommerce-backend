import { Module } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { AuthController } from './auth.controller.js';
import { JwtAuth } from './providers/jwt-auth.provider.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserEntity } from '../users/entities/user.entity.js';
import { UsersModule } from '../users/users.module.js';
import { RefreshTokenEntity } from './entities/refresh-token.entity.js';
import { EmailTokenEntity } from './entities/email-token.entity.js';
import { AuthenticationStore } from './providers/authentication.store.js';
import { EmailVerificationMailer } from './providers/email-verification.mailer.js';
import { PasswordResetMailer } from './providers/password-reset.mailer.js';
import { ConfigService } from '@nestjs/config';
import { JwtVerifier } from '@nestjs/authentication';
import { SessionEntity } from './entities/session.entity.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      UserEntity,
      RefreshTokenEntity,
      EmailTokenEntity,
      SessionEntity,
    ]),
    UsersModule,
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    JwtAuth,
    AuthenticationStore,
    EmailVerificationMailer,
    PasswordResetMailer,
    {
      provide: JwtVerifier,
      inject: [ConfigService],
      useFactory: (cfg: ConfigService) =>
        new JwtVerifier({ key: cfg.getOrThrow<string>('JWT_SECRET') }),
    },
  ],
})
export class AuthModule {}
