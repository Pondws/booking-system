import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthedRequest, IS_PUBLIC, ROLES } from './decorators';
import { Role } from '@booking/shared';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(ctx: ExecutionContext): boolean {
    const target = [ctx.getHandler(), ctx.getClass()];
    if (this.reflector.getAllAndOverride<boolean>(IS_PUBLIC, target))
      return true;

    const roles = this.reflector.getAllAndOverride<Role[] | undefined>(
      ROLES,
      target,
    );
    if (!roles) return true;

    const user = ctx.switchToHttp().getRequest<Partial<AuthedRequest>>().user;
    if (!user || !roles.includes(user.role)) throw new ForbiddenException();
    return true;
  }
}
