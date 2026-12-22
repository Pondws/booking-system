import { Module } from '@nestjs/common';
import { ShopController } from './shop.controller';
import { PublicShopController } from './public-shop.controller';
import { ShopSettingsController } from './shop-settings.controller';
import { ShopService } from './shop.service';

@Module({
  controllers: [PublicShopController, ShopController, ShopSettingsController],
  providers: [ShopService],
  exports: [ShopService],
})
export class ShopModule {}
