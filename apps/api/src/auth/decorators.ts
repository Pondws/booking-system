import { PublicUser, Role } from "@booking/shared";
import { createParamDecorator, ExecutionContext, SetMetadata } from "@nestjs/common";
import type { Request } from "express";

export const IS_PUBLIC = "isPublic";
export function Public() {
  return SetMetadata(IS_PUBLIC, true);
}

export const ROLES = "roles";
export function Roles(...roles: Role[]) {
  return SetMetadata(ROLES, roles);
}

export type AuthedRequest = Request & { user: PublicUser };

export const CurrentUser = createParamDecorator(
  (_: unknown, ctx: ExecutionContext): PublicUser =>
    ctx.switchToHttp().getRequest<AuthedRequest>().user,
);
