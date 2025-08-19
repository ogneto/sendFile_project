import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROUTE_POLICIES_KEY, USER } from '../auth.const';
import { UserService } from 'src/user/user.service';
import { Request } from 'express';
import { AuthExceptions } from 'src/commons/exceptions/auth-exceptions';

@Injectable()
export class RoutePolicieGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly userService: UserService,
    private readonly authExceptions: AuthExceptions,
  ) {}

  public async canActivate(context: ExecutionContext): Promise<boolean> {
    const routePoliceRequired = this.reflector.get(
      ROUTE_POLICIES_KEY,
      context.getHandler(),
    );

    if (!routePoliceRequired) {
      return true;
    }

    const request: Request = context.switchToHttp().getRequest();
    const user = await this.userService.findOneById(request[USER].id);

    if (!user.routePolicies.includes(routePoliceRequired)) {
      this.authExceptions.noPolices();
    }

    return true;
  }
}
