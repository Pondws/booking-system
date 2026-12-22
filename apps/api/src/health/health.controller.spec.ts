import { ServiceUnavailableException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service';
import { HealthController } from './health.controller';

describe('HealthController', () => {
  const prisma = { $queryRaw: jest.fn() };
  let controller: HealthController;

  beforeEach(async () => {
    prisma.$queryRaw.mockReset();
    const moduleRef = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [{ provide: PrismaService, useValue: prisma }],
    }).compile();
    controller = moduleRef.get(HealthController);
  });

  it('ตอบ ok เมื่อ DB ตอบ', async () => {
    prisma.$queryRaw.mockResolvedValue([{ '?column?': 1 }]);
    await expect(controller.check()).resolves.toMatchObject({
      status: 'ok',
      db: 'up',
    });
  });

  it('โยน 503 เมื่อ DB ล่ม', async () => {
    prisma.$queryRaw.mockRejectedValue(new Error('connection refused'));
    await expect(controller.check()).rejects.toBeInstanceOf(
      ServiceUnavailableException,
    );
  });

  it('ไม่ส่งรายละเอียด error ของ DB ออกไป', async () => {
    prisma.$queryRaw.mockRejectedValue(
      new Error(
        'password authentication failed for user "booking" at db.internal:5432',
      ),
    );
    const err = await controller.check().catch((e: unknown) => e);
    const body = JSON.stringify(
      (err as ServiceUnavailableException).getResponse(),
    );
    expect(body).not.toContain('booking');
    expect(body).not.toContain('db.internal');
  });
});
