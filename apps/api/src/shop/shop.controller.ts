import { Controller, ForbiddenException, Get } from '@nestjs/common';
import { CurrentUser, Roles } from '../auth/decorators';
import { PrismaService } from '../prisma/prisma.service';
import type { PublicUser } from '@booking/shared';

@Roles("STAFF", "OWNER")
@Controller('shop')
export class ShopController {
  constructor(private readonly prisma: PrismaService) { }

  @Get("me")
  me(@CurrentUser() user: PublicUser) {
    if (!user.shopId) throw new ForbiddenException();
    return this.prisma.shop.findUniqueOrThrow({
      where: { id: user.shopId },
      select: { id: true, slug: true, name: true, timezone: true }
    })
  }
}
