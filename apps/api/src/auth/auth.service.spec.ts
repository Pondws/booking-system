import { Test } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service';
import { AuthService } from './auth.service';
import { Prisma } from '../generated/prisma/client';
import { ConflictException } from '@nestjs/common';

describe('AuthService.register', () => {
  const prisma = { user: { create: jest.fn() } };
  let service: AuthService;

  beforeEach(async () => {
    prisma.user.create.mockReset();
    const moduleRef = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: PrismaService,
          useValue: prisma,
        },
      ],
    }).compile();
    service = moduleRef.get(AuthService);
  });

  const input = {
    email: 'test@example.com',
    name: 'Tester',
    password: 'correct horse',
  };

  it('อีเมลซ้ำ (P2002) -> 409', async () => {
    prisma.user.create.mockRejectedValue(
      new Prisma.PrismaClientKnownRequestError('Unique contraint failed', {
        code: 'P2002',
        clientVersion: 'test',
      }),
    );
    await expect(service.register(input)).rejects.toBeInstanceOf(
      ConflictException,
    );
  });

  it('error อื่นของ DB -> โยนต่อ (ไม่แปลงเป็น 409 มั่วๆ)', async () => {
    prisma.user.create.mockRejectedValue(new Error('connection lost'));
    await expect(service.register(input)).rejects.not.toBeInstanceOf(
      ConflictException,
    );
  });

  it('ไม่ส่ง role ให้ Prisma และเก็บเฉพาะ hash', async () => {
    prisma.user.create.mockResolvedValue({
      id: 'x',
      email: input.email,
      name: 'Tester',
      role: 'CUSTOMER',
    });
    await service.register({ ...input, role: 'OWNER' } as typeof input);

    const { data, select } = prisma.user.create.mock.calls[0][0];
    expect(data).not.toHaveProperty('role');
    expect(data).not.toHaveProperty('password');
    expect(data.passwordHash).toMatch(/^scrypt\$/);
    expect(select).not.toHaveProperty('passwordHash');
  });
});

describe('AuthService.logoutAll', () => {
  const prisma = { session: { deleteMany: jest.fn() } };
  const service = new AuthService(prisma as unknown as PrismaService);

  beforeEach(() => prisma.session.deleteMany.mockReset());

  it('ลบเฉพาะ session ของ userId นี้', async () => {
    await service.logoutAll('u1');
    expect(prisma.session.deleteMany).toHaveBeenCalledWith({
      where: { userId: 'u1' },
    });
  });

  it('userId ว่าง/undefined → ไม่ลบอะไรเลย', async () => {
    await expect(
      service.logoutAll(undefined as unknown as string),
    ).rejects.toThrow();
    await expect(service.logoutAll('')).rejects.toThrow();
    expect(prisma.session.deleteMany).not.toHaveBeenCalled();
  });
});
