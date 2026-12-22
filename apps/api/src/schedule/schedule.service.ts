import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { BusinessHour, PublicHours } from '@booking/shared';
import { Prisma } from '../generated/prisma/client';

const hourSelect = {
  weekday: true,
  openMin: true,
  closeMin: true,
} satisfies Prisma.BusinessHourSelect;

@Injectable()
export class ScheduleService {
  constructor(private readonly prisma: PrismaService) {}

  getHours(shopId: string): Promise<BusinessHour[]> {
    return this.prisma.businessHour.findMany({
      where: { shopId },
      select: hourSelect,
      orderBy: [{ weekday: 'asc' }, { openMin: 'asc' }],
    });
  }

  async putHours(
    shopId: string,
    hours: BusinessHour[],
  ): Promise<BusinessHour[]> {
    await this.prisma.$transaction([
      this.prisma.businessHour.deleteMany({ where: { shopId } }),
      this.prisma.businessHour.createMany({
        data: hours.map((h) => ({
          shopId,
          weekday: h.weekday,
          openMin: h.openMin,
          closeMin: h.closeMin,
        })),
      }),
    ]);
    return this.getHours(shopId);
  }

  async getPublicHours(slug: string): Promise<PublicHours> {
    const shop = await this.prisma.shop.findUnique({
      where: { slug },
      select: { id: true, timezone: true },
    });
    if (!shop) throw new NotFoundException('ไม่พบร้านนี้');
    return { timezone: shop.timezone, hours: await this.getHours(shop.id) };
  }
}
