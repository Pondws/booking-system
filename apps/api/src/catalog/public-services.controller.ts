import { Controller, Get, Param } from "@nestjs/common";
import { shopSlugSchema } from "@booking/shared";
import { Public } from "../auth/decorators";
import { CatalogService } from "./catalog.service";

@Controller("shops/:slug/services")
export class PublicServicesController {
  constructor(private readonly catalog: CatalogService) {}

  @Public()
  @Get()
  list(@Param("slug", { schema: shopSlugSchema }) slug: string) {
    return this.catalog.listPublic(slug);
  }
}
