import { Module } from '@nestjs/common';
import {
  PublicServicesController,
  ShopServicesController,
} from './catalog.controller';
import { CatalogService } from './catalog.service';

@Module({
  controllers: [PublicServicesController, ShopServicesController],
  providers: [CatalogService],
})
export class CatalogModule {}
