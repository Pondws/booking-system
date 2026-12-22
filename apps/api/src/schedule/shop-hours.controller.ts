import { Body, Controller, Get, Put } from "@nestjs/common";
import { BusinessHourService } from "./business-hour.service";
import { CurrentUser, Roles } from "../auth/decorators";
import { putHoursSchema, type PutHours, type PublicUser } from "@booking/shared";
import { shopIdOf } from "../common/shop-id-of";

@Roles("OWNER")
@Controller("shop/hours")
export class ShopHoursController {
  constructor(private readonly hours: BusinessHourService) {}

  @Get()
  async get(@CurrentUser() user: PublicUser) {
    return { hours: await this.hours.getHours(shopIdOf(user)) };
  }

  @Put()
  async put(@CurrentUser() user: PublicUser, @Body({ schema: putHoursSchema }) body: PutHours) {
    return { hours: await this.hours.putHours(shopIdOf(user), body.hours) };
  }
}
