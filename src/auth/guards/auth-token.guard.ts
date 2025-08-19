import {
  CanActivate,
  ExecutionContext,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';
import { AuthExceptions } from 'src/commons/exceptions/auth-exceptions';
import { UserService } from 'src/user/user.service';
import jwtConfig from '../configs/jwt/jwt.config';
import { ConfigType } from '@nestjs/config';
import { TOKEN_PAYLOAD_REQUEST_KEY, USER } from '../auth.const';

@Injectable()
export class AuthTokenGuard implements CanActivate {
  constructor(
    private readonly authExceptions: AuthExceptions,
    private readonly userService: UserService,
    private readonly jwtService: JwtService,
    @Inject(jwtConfig.KEY)
    private readonly jwtConfigurations: ConfigType<typeof jwtConfig>,
  ) {}

  public async canActivate(context: ExecutionContext): Promise<boolean> {
    const request: Request = context.switchToHttp().getRequest();
    const token = this.extractTokenFromHeader(request);

    if (!token) {
      this.authExceptions.noToken();
    }

    try {
      const payload = await this.jwtService.verifyAsync(
        token,
        this.jwtConfigurations,
      );

      const user = await this.userService.findOneById(payload.sub);

      request[USER] = user;
      request[TOKEN_PAYLOAD_REQUEST_KEY] = payload;
    } catch (error) {
      throw new UnauthorizedException(error.message);
    }

    return true;
  }

  public extractTokenFromHeader(request: Request): undefined | string {
    const authorization = request.headers?.authorization;

    if (!authorization) {
      return;
    }

    return authorization.split(' ')[1];
  }
}
