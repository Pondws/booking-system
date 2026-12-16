import { ConflictException, NotFoundException } from "@nestjs/common";
import type { ConfigService } from "@nestjs/config";
import { Prisma } from "../generated/prisma/client";
import type { PrismaService } from "../prisma/prisma.service";
import { CatalogService } from "./catalog.service";
import { Env } from "../config/env.schema";

const knownError = (code: string) =>
  new Prisma.PrismaClientKnownRequestError("x", { code, clientVersion: "test" });

describe("CatalogService", () => {
  const prisma = { service: { findMany: jest.fn(), create: jest.fn(), update: jest.fn() } };
  const config = { get: jest.fn().mockReturnValue("pond-eiei-barber") };
  const service = new CatalogService(prisma as unknown as PrismaService, config as unknown as ConfigService<Env, true>,);

  beforeEach(() => jest.clearAllMocks());

  it("listPublic: ดึงเฉพาะ ACTIVE ของร้านจาก env", async () => {
    prisma.service.findMany.mockResolvedValue([]);
    await service.listPublic();
    expect(prisma.service.findMany.mock.calls[0][0].where).toEqual({ status: "ACTIVE", shop: { slug: "pond-eiei-barber" } });
  });

  it("listPublic: ไม่ส่ง status ออกไป และราคาเป็น string 2 ตำแหน่ง", async () => {
    prisma.service.findMany.mockResolvedValue([
      { id: "s1", name: "ตัดผม", durationMin: 45, price: new Prisma.Decimal("350.5") },
    ]);
    const [s] = await service.listPublic();
    expect(s).not.toHaveProperty("status");
    expect(s.price).toBe("350.50");
  });

  it("update: ใช้ทั้ง id และ shopId ในเงื่อนไข (กันข้ามร้าน)", async () => {
    prisma.service.update.mockResolvedValue({ id: "s1", name: "x", durationMin: 30, price: new Prisma.Decimal(1), status: "ACTIVE" });
    await service.update("shop-a", "s1", { price: "1" });
    expect(prisma.service.update.mock.calls[0][0].where).toEqual({ id: "s1", shopId: "shop-a" });
  });

  it("update: ไม่เจอ (P2025) → 404", async () => {
    prisma.service.update.mockRejectedValue(knownError("P2025"));
    await expect(service.update("shop-a", "s1", { price: "1" })).rejects.toBeInstanceOf(NotFoundException);
  });

  it("create: ชื่อซ้ำ (P2002) → 409", async () => {
    prisma.service.create.mockRejectedValue(knownError("P2002"));
    await expect(service.create("shop-a", { name: "x", durationMin: 30, price: "1", status: "ACTIVE" })).rejects.toBeInstanceOf(ConflictException);
  });
});