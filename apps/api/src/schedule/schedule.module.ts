import { Module } from "@nestjs/common";
import { PublicHoursController } from "./public-hours.controller";
import { ScheduleService } from "./schedule.service";
import { ShopHoursController } from "./shop-hours.controller";

@Module({
  controllers: [ShopHoursController, PublicHoursController],
  providers: [ScheduleService],
})
export class ScheduleModule { }
