import { forwardRef, Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { HashingService } from './hashing/hashing.service';
import { BcryptService } from './hashing/bcrypt.service';
import { UserModule } from 'src/user/user.module';
import { AuthExceptions } from 'src/commons/exceptions/auth-exceptions';
import { ConfigModule } from '@nestjs/config';
import jwtConfig from './configs/jwt/jwt.config';
import { JwtModule } from '@nestjs/jwt';
import { AuthTokenGuard } from './guards/auth-token.guard';

@Module({
  imports: [
    forwardRef(() => UserModule),
    ConfigModule.forFeature(jwtConfig),
    JwtModule.registerAsync(jwtConfig.asProvider()),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    AuthExceptions,
    AuthTokenGuard,
    {
      provide: HashingService,
      useClass: BcryptService,
    },
  ],
  exports: [
    HashingService,
    AuthExceptions,
    AuthTokenGuard,
    JwtModule,
    ConfigModule,
  ],
})
export class AuthModule {}
