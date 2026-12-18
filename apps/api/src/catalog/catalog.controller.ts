import { Body, Controller, ForbiddenException, Get, Param, Patch, Post } from '@nestjs/common';
import { CatalogService } from './catalog.service';
import { CurrentUser, Public, Roles } from '../auth/decorators';
import {
  createServiceSchema,
  updateServiceSchema,
  type PublicUser,
  type PublicService,
  type Service,
  type CreateServiceInput,
  type UpdateServiceInput,
  shopSlugSchema,
} from '@booking/shared';
import z from 'zod';

const idSchema = z.uuid();

function shopIdOf(user: PublicUser): string {
  if (!user.shopId) throw new ForbiddenException();
  return user.shopId;
}

@Controller('shops/:slug/services')
export class PublicServicesController {
  constructor(private readonly catalog: CatalogService) { }

  @Public()
  @Get()
  list(@Param("slug", { schema: shopSlugSchema }) slug: string) {
    return this.catalog.listPublic(slug)
  }
}

@Roles("OWNER")
@Controller('shop/services')
export class ShopServicesController {
  constructor(private readonly catalog: CatalogService) { }

  @Get()
  list(@CurrentUser() user: PublicUser): Promise<Service[]> {
    return this.catalog.listForShop(shopIdOf(user));
  }

  @Post()
  create(
    @CurrentUser() user: PublicUser,
    @Body({ schema: createServiceSchema }) body: CreateServiceInput
  ): Promise<Service> {
    return this.catalog.create(shopIdOf(user), body);
  }

  @Patch(":id")
  update(
    @CurrentUser() user: PublicUser,
    @Param("id", { schema: idSchema }) id: string,
    @Body({ schema: updateServiceSchema }) body: UpdateServiceInput,
  ): Promise<Service> {
    return this.catalog.update(shopIdOf(user), id, body);
  }
}







