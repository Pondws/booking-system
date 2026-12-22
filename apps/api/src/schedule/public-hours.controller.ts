import { Controller, Get, Param } from "@nestjs/common";
import { BusinessHourService } from "./business-hour.service";
import { shopSlugSchema } from "@booking/shared";
import { Public } from "../auth/decorators";

@Public()
@Controller("shops/:slug/hours")
export class PublicHoursController {
  constructor(private readonly business: BusinessHourService) {}

  @Get()
  get(@Param("slug", { schema: shopSlugSchema }) slug: string) {
    return this.business.getPublicHours(slug);
  }
}
