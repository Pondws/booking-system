import { Module } from '@nestjs/common';
import { ShopController } from './shop.controller';
import { PublicShopController } from './public-shop.controller';

@Module({
  controllers: [PublicShopController, ShopController]
})
export class ShopModule {}
