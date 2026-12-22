import { ConflictException, NotFoundException } from '@nestjs/common';
import { Prisma } from '../generated/prisma/client';
import type { PrismaService } from '../prisma/prisma.service';
import { CatalogService } from './catalog.service';

const prisma = {
  shop: { findUnique: jest.fn() },
  service: {
    findUnique: jest.fn(),
    findMany: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
  },
};
const service = new CatalogService(prisma as unknown as PrismaService);

const knownError = (code: string) =>
  new Prisma.PrismaClientKnownRequestError('x', {
    code,
    clientVersion: 'test',
  });

describe('listPublic', () => {
  it('ร้านไม่มีอยู่จริง → 404 และไม่ query บริการต่อ', async () => {
    prisma.shop.findUnique.mockResolvedValue(null);
    await expect(service.listPublic('no-such-shop')).rejects.toBeInstanceOf(
      NotFoundException,
    );
    expect(prisma.service.findMany).not.toHaveBeenCalled();
  });

  it('กรองตาม shopId ของร้านนั้นและเฉพาะ ACTIVE', async () => {
    prisma.shop.findUnique.mockResolvedValue({ id: 'shop-1' });
    prisma.service.findMany.mockResolvedValue([]);
    await service.listPublic('barber-1');
    expect(prisma.service.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { shopId: 'shop-1', status: 'ACTIVE' },
      }),
    );
  });
});

describe('CatalogService', () => {
  beforeEach(() => jest.clearAllMocks());

  it('update: ใช้ทั้ง id และ shopId ในเงื่อนไข (กันข้ามร้าน)', async () => {
    prisma.service.update.mockResolvedValue({
      id: 's1',
      name: 'x',
      durationMin: 30,
      price: new Prisma.Decimal(1),
      status: 'ACTIVE',
    });
    await service.update('shop-a', 's1', { price: '1' });
    expect(prisma.service.update.mock.calls[0][0].where).toEqual({
      id: 's1',
      shopId: 'shop-a',
    });
  });

  it('update: ไม่เจอ (P2025) → 404', async () => {
    prisma.service.update.mockRejectedValue(knownError('P2025'));
    await expect(
      service.update('shop-a', 's1', { price: '1' }),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('create: ชื่อซ้ำ (P2002) → 409', async () => {
    prisma.service.create.mockRejectedValue(knownError('P2002'));
    await expect(
      service.create('shop-a', {
        name: 'x',
        durationMin: 30,
        price: '1',
        status: 'ACTIVE',
      }),
    ).rejects.toBeInstanceOf(ConflictException);
  });
});
