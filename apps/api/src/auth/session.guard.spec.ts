import { UnauthorizedException, type ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { AuthService } from './auth.service';
import { SessionGuard } from './session.guard';

const user = { id: 'u1', email: 'a@b.c', name: 'A', role: 'CUSTOMER' as const };

function ctxWith(req: Record<string, unknown>): ExecutionContext {
  return {
    getHandler: () => () => undefined,
    getClass: () => class {},
    switchToHttp: () => ({ getRequest: () => req }),
  } as unknown as ExecutionContext;
}

describe('SessionGuard', () => {
  const auth = { findSessionUser: jest.fn() };
  const reflector = new Reflector();
  const guard = new SessionGuard(reflector, auth as unknown as AuthService);

  beforeEach(() => {
    auth.findSessionUser.mockReset();
    jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(undefined);
  });

  it('route ที่ไม่ได้ติด @Public และไม่มี session → 401', async () => {
    auth.findSessionUser.mockResolvedValue(null);
    await expect(
      guard.canActivate(ctxWith({ cookies: {} })),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('ไม่มี cookies เลย (cookie-parser ไม่ทำงาน) → ยัง 401 ไม่ crash', async () => {
    auth.findSessionUser.mockResolvedValue(null);
    await expect(guard.canActivate(ctxWith({}))).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });

  it('session ถูกต้อง → ผ่าน และใส่ user ไว้ใน req', async () => {
    auth.findSessionUser.mockResolvedValue(user);
    const req: Record<string, unknown> = { cookies: { sid: 'x'.repeat(43) } };
    await expect(guard.canActivate(ctxWith(req))).resolves.toBe(true);
    expect(req.user).toEqual(user);
  });

  it('@Public → ผ่านโดยไม่ต้องเช็ก session', async () => {
    jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(true);
    await expect(guard.canActivate(ctxWith({}))).resolves.toBe(true);
    expect(auth.findSessionUser).not.toHaveBeenCalled();
  });
});
