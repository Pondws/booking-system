import { Controller, Get } from '@nestjs/common';
import { CurrentUser, Roles } from '../auth/decorators';
import { PrismaService } from '../prisma/prisma.service';
import type { PublicUser } from '@booking/shared';
import { shopIdOf } from '../common/shop-id-of';

@Roles('STAFF', 'OWNER')
@Controller('shop')
export class ShopController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('me')
  me(@CurrentUser() user: PublicUser) {
    return this.prisma.shop.findUniqueOrThrow({
      where: { id: shopIdOf(user) },
      select: { id: true, slug: true, name: true, timezone: true },
    });
  }
}
