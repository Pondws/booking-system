import { ForbiddenException } from '@nestjs/common';
import { PublicUser } from '@booking/shared';

export function shopIdOf(user: PublicUser): string {
  if (!user.shopId) throw new ForbiddenException();
  return user.shopId;
}
