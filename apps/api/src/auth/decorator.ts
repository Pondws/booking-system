import { PublicUser } from "@booking/shared";
import { createParamDecorator, ExecutionContext, SetMetadata } from "@nestjs/common";
import type { Request } from 'express';

export const IS_PUBLIC = "isPublic";

export const Public = () => SetMetadata(IS_PUBLIC, true);

export type AuthedRequest = Request & { user: PublicUser }

export const CurrentUser = createParamDecorator(
  (_: unknown, ctx: ExecutionContext): PublicUser => ctx.switchToHttp().getRequest<AuthedRequest>().user,
)