import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { ShopSettings, UpdateShopSettingsInput } from "@booking/shared";
import { Prisma } from "../generated/prisma/client";

const settingSelect = {
  cancelBeforeHours: true,
  remindBeforeHours: true,
  bookAheadDays: true,
} satisfies Prisma.ShopSelect;

@Injectable()
export class ShopService {
  constructor(private readonly prisma: PrismaService) {}

  getSettings(shopId: string): Promise<ShopSettings> {
    return this.prisma.shop.findUniqueOrThrow({
      where: { id: shopId },
      select: settingSelect,
    });
  }

  updateSettings(shopId: string, input: UpdateShopSettingsInput): Promise<ShopSettings> {
    return this.prisma.shop.update({
      where: { id: shopId },
      data: {
        cancelBeforeHours: input.cancelBeforeHours,
        remindBeforeHours: input.remindBeforeHours,
        bookAheadDays: input.bookAheadDays,
      },
      select: settingSelect,
    });
  }
}
