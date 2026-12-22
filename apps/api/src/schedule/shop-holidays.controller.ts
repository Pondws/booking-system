import {
  Body,
  Controller,
  Get,
  Post,
  Delete,
  HttpCode,
  Param,
} from '@nestjs/common';
import { CurrentUser, Roles } from '../auth/decorators';
import { HolidayService } from './holiday.service';
import {
  createHolidaySchema,
  type PublicUser,
  type CreateHolidayInput,
  type Holiday,
  idSchema,
} from '@booking/shared';
import { shopIdOf } from '../common/shop-id-of';

@Roles('OWNER')
@Controller('shop/holidays')
export class ShopHolidaysController {
  constructor(private readonly holidays: HolidayService) {}

  @Get()
  list(@CurrentUser() user: PublicUser): Promise<Holiday[]> {
    return this.holidays.list(shopIdOf(user));
  }

  @Post()
  create(
    @CurrentUser() user: PublicUser,
    @Body({ schema: createHolidaySchema }) body: CreateHolidayInput,
  ): Promise<Holiday> {
    return this.holidays.create(shopIdOf(user), body);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(
    @CurrentUser() user: PublicUser,
    @Param('id', { schema: idSchema }) id: string,
  ): Promise<void> {
    return this.holidays.remove(shopIdOf(user), id);
  }
}
