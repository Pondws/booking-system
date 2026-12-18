import { ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import type {
  CreateServiceInput,
  PublicService,
  Service,
  UpdateServiceInput,
} from "@booking/shared";
import type { Env } from "../config/env.schema";
import { Prisma } from "../generated/prisma/client";
import { PrismaService } from "../prisma/prisma.service";

const serviceSelect = {
  id: true, name: true, durationMin: true, price: true, status: true,
} satisfies Prisma.ServiceSelect;
type ServiceRow = Prisma.ServiceGetPayload<{ select: typeof serviceSelect }>;

const publicServiceSelect = {
  id: true, name: true, durationMin: true, price: true,
} satisfies Prisma.ServiceSelect;
type PublicServiceRow = Prisma.ServiceGetPayload<{ select: typeof publicServiceSelect }>;

const toService = (r: ServiceRow): Service => ({
  id: r.id,
  name: r.name,
  durationMin: r.durationMin,
  price: r.price.toFixed(2),
  status: r.status,
});

const toPublicService = (r: PublicServiceRow): PublicService => ({
  id: r.id,
  name: r.name,
  durationMin: r.durationMin,
  price: r.price.toFixed(2),
});

@Injectable()
export class CatalogService {
  constructor(private readonly prisma: PrismaService) {}

  async listPublic(slug: string): Promise<PublicService[]> { 
    const shop = await this.prisma.shop.findUnique({
      where: { slug },
      select: {
        id: true,
        name: true,
        timezone: true
      }
    });
    if (!shop) throw new NotFoundException("ไม่พบร้านนี้")

    const rows = await this.prisma.service.findMany({
      where: { shopId: shop.id, status: "ACTIVE" },
      select: publicServiceSelect,
      orderBy: { name: "asc" },
    });
    return rows.map(toPublicService);
  }

  async listForShop(shopId: string): Promise<Service[]> {
    const rows = await this.prisma.service.findMany({
      where: { shopId },
      select: serviceSelect,
      orderBy: { name: "asc" },
    });
    return rows.map(toService);
  }

  async create(shopId: string, input: CreateServiceInput): Promise<Service> {
    try {
      return toService(
        await this.prisma.service.create({
          data: { ...input, shopId },
          select: serviceSelect,
        }),
      );
    } catch (error) {
      throw this.mapError(error);
    }
  }

  async update(shopId: string, id: string, input: UpdateServiceInput): Promise<Service> {
    try {
      return toService(
        await this.prisma.service.update({
          where: { id, shopId },
          data: input,
          select: serviceSelect,
        }),
      );
    } catch (error) {
      throw this.mapError(error);
    }
  }

  private mapError(e: unknown): unknown {
    if (e instanceof Prisma.PrismaClientKnownRequestError) {
      if (e.code === "P2002") return new ConflictException("มีบริการชื่อนี้อยู่แล้ว");
      if (e.code === "P2025") return new NotFoundException();
    }
    return e;
  }
}