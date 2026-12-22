import { Body, Controller, Get, Param, Patch, Post } from "@nestjs/common";
import { CatalogService } from "./catalog.service";
import { CurrentUser, Roles } from "../auth/decorators";
import {
  createServiceSchema,
  updateServiceSchema,
  type PublicUser,
  type Service,
  type CreateServiceInput,
  type UpdateServiceInput,
  idSchema,
} from "@booking/shared";
import { shopIdOf } from "../common/shop-id-of";

@Roles("OWNER")
@Controller("shop/services")
export class ShopServicesController {
  constructor(private readonly catalog: CatalogService) {}

  @Get()
  list(@CurrentUser() user: PublicUser): Promise<Service[]> {
    return this.catalog.listForShop(shopIdOf(user));
  }

  @Post()
  create(
    @CurrentUser() user: PublicUser,
    @Body({ schema: createServiceSchema }) body: CreateServiceInput,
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
