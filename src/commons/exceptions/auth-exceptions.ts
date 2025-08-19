import { Injectable, UnauthorizedException } from '@nestjs/common';

@Injectable()
export class AuthExceptions {
  invalidLogin(): never {
    throw new UnauthorizedException(`Your email or password is incorrect.`);
  }

  noToken(): never {
    throw new UnauthorizedException(
      `You aren't logged. You need to make login in.`,
    );
  }

  canNotEdit(): never {
    throw new UnauthorizedException(`You can't edit other users.`);
  }

  canNotDelete(): never {
    throw new UnauthorizedException(`You can't delete other users.`);
  }

  noPolices(): never {
    throw new UnauthorizedException(
      `You don't have authorization to access this route.`,
    );
  }
}
