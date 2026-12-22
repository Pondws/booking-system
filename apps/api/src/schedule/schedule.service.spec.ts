import { NotFoundException } from '@nestjs/common';
import { ScheduleService } from './schedule.service';

const prisma = {
  businessHour: {
    findMany: jest.fn(),
    deleteMany: jest.fn(),
    createMany: jest.fn(),
  },
  shop: { findUnique: jest.fn() },
  $transaction: jest.fn(),
};
const service = new ScheduleService(prisma as never);

beforeEach(() => jest.resetAllMocks());

describe('putHours', () => {
  it('🛡️ ลบและสร้างเฉพาะร้านของตัวเอง ใน transaction เดียว', async () => {
    prisma.businessHour.findMany.mockResolvedValue([]);
    await service.putHours('shop-1', [
      { weekday: 1, openMin: 600, closeMin: 720 },
    ]);

    expect(prisma.$transaction).toHaveBeenCalledTimes(1);
    expect(prisma.businessHour.deleteMany).toHaveBeenCalledWith({
      where: { shopId: 'shop-1' },
    });
    expect(prisma.businessHour.createMany).toHaveBeenCalledWith({
      data: [{ shopId: 'shop-1', weekday: 1, openMin: 600, closeMin: 720 }],
    });
  });
});

describe('getPublicHours', () => {
  it('ไม่พบร้าน → 404 และไม่ค้นเวลาทำการ', async () => {
    prisma.shop.findUnique.mockResolvedValue(null);
    await expect(service.getPublicHours('nope')).rejects.toThrow(
      NotFoundException,
    );
    expect(prisma.businessHour.findMany).not.toHaveBeenCalled();
  });

  it('คืน timezone + เวลาทำการของร้านนั้น', async () => {
    prisma.shop.findUnique.mockResolvedValue({
      id: 'shop-1',
      timezone: 'Asia/Bangkok',
    });
    prisma.businessHour.findMany.mockResolvedValue([
      { weekday: 1, openMin: 600, closeMin: 720 },
    ]);

    await expect(service.getPublicHours('a')).resolves.toEqual({
      timezone: 'Asia/Bangkok',
      hours: [{ weekday: 1, openMin: 600, closeMin: 720 }],
    });
    expect(prisma.businessHour.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { shopId: 'shop-1' } }),
    );
  });
});
