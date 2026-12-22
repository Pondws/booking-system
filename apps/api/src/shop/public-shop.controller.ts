import { Controller, Param, Get, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Public } from '../auth/decorators';
import { shopSlugSchema, PublicShop } from '@booking/shared';

@Controller('shops')
export class PublicShopController {
  constructor(private readonly prisma: PrismaService) {}

  @Public()
  @Get(':slug')
  async get(
    @Param('slug', { schema: shopSlugSchema }) slug: string,
  ): Promise<PublicShop> {
    const shop = await this.prisma.shop.findUnique({
      where: { slug },
      select: {
        slug: true,
        name: true,
        timezone: true,
      },
    });
    if (!shop) throw new NotFoundException('ไม่พบร้านนี้');
    return shop;
  }
}
