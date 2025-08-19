import { Inject, Injectable } from '@nestjs/common';
import { UserLoginDto } from './dto/user-login.dto';
import { HashingService } from './hashing/hashing.service';
import { UserService } from 'src/user/user.service';
import { AuthExceptions } from 'src/commons/exceptions/auth-exceptions';
import jwtConfig from './configs/jwt/jwt.config';
import { ConfigType } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { User } from 'src/user/entities/user.entity';
import { generateTokensInterface } from 'src/commons/interfaces/auth.interface';

@Injectable()
export class AuthService {
  constructor(
    private readonly hashingService: HashingService,
    private readonly userService: UserService,
    private readonly authExceptions: AuthExceptions,
    @Inject(jwtConfig.KEY)
    private readonly jwtConfigurations: ConfigType<typeof jwtConfig>,
    private readonly jwtService: JwtService,
  ) {}

  public async userLogin(userLoginDto: UserLoginDto) {
    const user = await this.userService.findOneByEmail(userLoginDto.email);

    const isValidPassword = await this.hashingService.compare(
      userLoginDto.password,
      user.userPassword,
    );

    if (!isValidPassword) {
      this.authExceptions.invalidLogin();
    }

    return this.generateTokens(user);
  }

  private async asyncSign(sub: string, expiresIn: number) {
    return await this.jwtService.signAsync(
      {
        sub,
      },
      {
        secret: this.jwtConfigurations.secret,
        issuer: this.jwtConfigurations.issuer,
        audience: this.jwtConfigurations.audience,
        expiresIn,
      },
    );
  }

  private async generateTokens(user: User): Promise<generateTokensInterface> {
    const accessToken = await this.asyncSign(
      user.id,
      this.jwtConfigurations.expiresIn,
    );
    const refreshToken = await this.asyncSign(
      user.id,
      this.jwtConfigurations.expiresInRefresh,
    );

    return {
      accessToken,
      refreshToken,
    };
  }
}
