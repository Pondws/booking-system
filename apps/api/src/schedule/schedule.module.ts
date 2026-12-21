import { Module } from "@nestjs/common";
import { PublicHoursController } from "./public-hours.controller";
import { ScheduleService } from "./schedule.service";
import { ShopHoursController } from "./shop-hours.controller";
import { HolidayService } from "./holiday.service";
import { ShopHolidaysController } from "./shop-holidays.controller";

@Module({
  controllers: [
    ShopHoursController,
    PublicHoursController,
    ShopHolidaysController
  ],
  providers: [
    ScheduleService,
    HolidayService,
  ],
})
export class ScheduleModule { }
