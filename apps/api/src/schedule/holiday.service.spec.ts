import { BadRequestException, NotFoundException } from '@nestjs/common';
import { createHolidaySchema, updateShopSettingsSchema } from '@booking/shared';
import { todayIn } from '../common/local-date';
import type { PrismaService } from '../prisma/prisma.service';
import { HolidayService } from './holiday.service';
import { ShopService } from '../shop/shop.service';

const prisma = {
  shop: { findUniqueOrThrow: jest.fn() },
  holiday: { findMany: jest.fn(), create: jest.fn(), deleteMany: jest.fn() },
};
const service = new HolidayService(prisma as unknown as PrismaService);

beforeEach(() => {
  jest.resetAllMocks();
  // 20 ธ.ค. 03:00 ที่ไทย = 19 ธ.ค. 20:00 UTC
  jest.useFakeTimers({ now: new Date('2026-12-19T20:00:00Z') });
  prisma.shop.findUniqueOrThrow.mockResolvedValue({ timezone: 'Asia/Bangkok' });
});
afterEach(() => jest.useRealTimers());

describe('todayIn', () => {
  it('ใช้วันที่ของร้าน ไม่ใช่ของ UTC', () => {
    expect(todayIn('Asia/Bangkok')).toBe('2026-12-20');
    expect(todayIn('UTC')).toBe('2026-12-19');
  });
});

describe('createHolidaySchema', () => {
  const ok = (v: unknown) => createHolidaySchema.safeParse(v).success;

  it.each([
    ['วันเดียว', '2026-12-31', '2026-12-31', true],
    ['ข้ามปี', '2026-12-31', '2027-01-02', true],
    ['366 วันพอดี', '2027-01-01', '2028-01-01', true],
    ['367 วัน', '2027-01-01', '2028-01-02', false],
    ['จบก่อนเริ่ม', '2026-12-31', '2026-12-30', false],
    ['วันที่ไม่มีจริง', '2027-02-29', '2027-02-29', false],
    ['มีเวลาติดมา', '2026-12-31T00:00:00Z', '2026-12-31', false],
  ])('%s', (_name, startDate, endDate, expected) => {
    expect(ok({ startDate, endDate })).toBe(expected);
  });
});

describe('HolidayService', () => {
  it('list: 🛡️ เฉพาะร้านตัวเอง และตัดที่ผ่านไปแล้วตามวันที่ของร้าน', async () => {
    prisma.holiday.findMany.mockResolvedValue([]);
    await service.list('shop-1');
    expect(prisma.holiday.findMany.mock.calls[0][0].where).toEqual({
      shopId: 'shop-1',
      endDate: { gte: new Date('2026-12-20T00:00:00Z') },
    });
  });

  it('create: หยุดวันนี้ได้ และตอบวันที่เป็น YYYY-MM-DD', async () => {
    prisma.holiday.create.mockImplementation(({ data }) =>
      Promise.resolve({ id: 'h1', ...data }),
    );
    await expect(
      service.create('shop-1', {
        startDate: '2026-12-20',
        endDate: '2026-12-20',
        note: '',
      }),
    ).resolves.toMatchObject({
      startDate: '2026-12-20',
      endDate: '2026-12-20',
      note: null,
    });
  });

  it('create: ผ่านไปแล้ว → 400 และไม่บันทึก', async () => {
    await expect(
      service.create('shop-1', {
        startDate: '2026-12-18',
        endDate: '2026-12-19',
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(prisma.holiday.create).not.toHaveBeenCalled();
  });

  it('remove: 🛡️ ใช้ทั้ง id และ shopId, ไม่เจอ → 404', async () => {
    prisma.holiday.deleteMany.mockResolvedValue({ count: 0 });
    await expect(
      service.remove('shop-1', 'h-of-shop-2'),
    ).rejects.toBeInstanceOf(NotFoundException);
    expect(prisma.holiday.deleteMany).toHaveBeenCalledWith({
      where: { id: 'h-of-shop-2', shopId: 'shop-1' },
    });
  });
});

describe('updateShopSettingsSchema', () => {
  it.each([
    ['แก้ค่าเดียว', { bookAheadDays: 60 }, true],
    ['ยกเลิกได้ถึงเวลานัด', { cancelBeforeHours: 0 }, true],
    ['จองล่วงหน้า 0 วัน', { bookAheadDays: 0 }, false],
    ['เกิน 168 ชั่วโมง', { remindBeforeHours: 169 }, false],
    ['ตัวเลขเป็น string', { bookAheadDays: '60' }, false],
    ['ว่าง', {}, false],
    ['มีแต่ field ที่ไม่รู้จัก', { slug: 'x' }, false],
  ])('%s', (_name, body, expected) => {
    expect(updateShopSettingsSchema.safeParse(body).success).toBe(expected);
  });

  it('🛡️ ตัด field ที่ไม่รู้จักทิ้ง', () => {
    expect(
      updateShopSettingsSchema.parse({ bookAheadDays: 60, slug: 'hacked' }),
    ).toEqual({ bookAheadDays: 60 });
  });

  it('🛡️ updateSettings ส่งให้ Prisma แค่ 3 field ของร้านตัวเอง', async () => {
    const prisma = { shop: { update: jest.fn().mockResolvedValue({}) } };
    await new ShopService(prisma as never).updateSettings('shop-1', {
      bookAheadDays: 60,
      slug: 'x',
    } as never);
    const { where, data } = prisma.shop.update.mock.calls[0][0];
    expect(where).toEqual({ id: 'shop-1' });
    expect(Object.keys(data).sort()).toEqual([
      'bookAheadDays',
      'cancelBeforeHours',
      'remindBeforeHours',
    ]);
  });
});
