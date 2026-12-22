import { Module } from "@nestjs/common";
import { PublicServicesController } from "./public-services.controller";
import { ShopServicesController } from "./shop-services.controller";
import { CatalogService } from "./catalog.service";

@Module({
  controllers: [PublicServicesController, ShopServicesController],
  providers: [CatalogService],
})
export class CatalogModule {}
