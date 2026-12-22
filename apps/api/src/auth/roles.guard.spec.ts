import { ForbiddenException, type ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RolesGuard } from './roles.guard';
import { IS_PUBLIC, ROLES } from './decorators';

function setup(meta: Record<string, unknown>, user?: { role: string }) {
  const reflector = new Reflector();
  jest
    .spyOn(reflector, 'getAllAndOverride')
    .mockImplementation((key: unknown) => meta[key as string]);
  const ctx = {
    getHandler: () => () => undefined,
    getClass: () => class {},
    switchToHttp: () => ({ getRequest: () => ({ user }) }),
  } as unknown as ExecutionContext;
  return () => new RolesGuard(reflector).canActivate(ctx);
}

describe('RolesGuard', () => {
  it('ไม่ระบุ role → คนที่ login แล้วผ่าน', () => {
    expect(setup({}, { role: 'CUSTOMER' })()).toBe(true);
  });
  it('role ตรง → ผ่าน', () => {
    expect(setup({ [ROLES]: ['STAFF', 'OWNER'] }, { role: 'STAFF' })()).toBe(
      true,
    );
  });
  it('role ไม่ตรง → 403', () => {
    expect(
      setup({ [ROLES]: ['STAFF', 'OWNER'] }, { role: 'CUSTOMER' }),
    ).toThrow(ForbiddenException);
  });
  it('ต้องการ role แต่ไม่มี user (ลำดับ guard ผิด) → 403 ไม่ใช่ผ่าน', () => {
    expect(setup({ [ROLES]: ['OWNER'] }, undefined)).toThrow(
      ForbiddenException,
    );
  });
  it('@Public → ผ่าน', () => {
    expect(setup({ [IS_PUBLIC]: true, [ROLES]: ['OWNER'] }, undefined)()).toBe(
      true,
    );
  });
});
