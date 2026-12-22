import { Module } from "@nestjs/common";
import { PublicHoursController } from "./public-hours.controller";
import { BusinessHourService } from "./business-hour.service";
import { ShopHoursController } from "./shop-hours.controller";
import { HolidayService } from "./holiday.service";
import { ShopHolidaysController } from "./shop-holidays.controller";

@Module({
  controllers: [ShopHoursController, PublicHoursController, ShopHolidaysController],
  providers: [BusinessHourService, HolidayService],
})
export class ScheduleModule {}
