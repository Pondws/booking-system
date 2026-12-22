import { Body, Controller, Get, Patch } from "@nestjs/common";
import { CurrentUser, Roles } from "../auth/decorators";
import { ShopService } from "./shop.service";
import {
  updateShopSettingsSchema,
  type PublicUser,
  type ShopSettings,
  type UpdateShopSettingsInput,
} from "@booking/shared";
import { shopIdOf } from "../common/shop-id-of";

@Roles("OWNER")
@Controller("shop/settings")
export class ShopSettingsController {
  constructor(private readonly shop: ShopService) {}

  @Get()
  get(@CurrentUser() user: PublicUser): Promise<ShopSettings> {
    return this.shop.getSettings(shopIdOf(user));
  }

  @Patch()
  update(
    @CurrentUser() user: PublicUser,
    @Body({ schema: updateShopSettingsSchema }) body: UpdateShopSettingsInput,
  ): Promise<ShopSettings> {
    return this.shop.updateSettings(shopIdOf(user), body);
  }
}
