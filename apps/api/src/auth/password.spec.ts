import { hashPassword, needsRehash, verifyPassword } from './password';

describe('password', () => {
  it('รหัสถูก -> true', async () => {
    const h = await hashPassword('correct horse');
    await expect(verifyPassword('correct horse', h)).resolves.toBe(true);
  });

  it('รหัสผิด -> false', async () => {
    const h = await hashPassword('correct horse');
    await expect(verifyPassword('wrong horse', h)).resolves.toBe(false);
  });

  it('รหัสเดียวกัน hash 2 ครั้งได้ผลไม่เหมือนกัน (salt)', async () => {
    const [a, b] = await Promise.all([
      hashPassword('same'),
      hashPassword('same'),
    ]);
    expect(a).not.toBe(b);
  });

  it('hash ไม่มีรหัสผ่านอยู่ข้างใน', async () => {
    const h = await hashPassword('supersecret123');
    expect(h).not.toContain('supersecret123');
    expect(h.startsWith('scrypt$131072$8$1$')).toBe(true);
  });

  it('รหัสภาษาไทยที่พิมพ์ต่างรูปแบบ ยังตรวจผ่าน (NFKC)', async () => {
    const h = await hashPassword('ｐａｓｓ１２３');
    await expect(verifyPassword('pass123', h)).resolves.toBe(true);
  });

  it.each([
    '',
    'garbage',
    'bcrypt$x$y',
    'scrypt$1$8$1$AAAA$BBBB',
    'scrypt$131072$8$1$a$b$extra',
  ])('hash ที่เสีย/รูปแบบแปลก (%s) -> false ไม่ throw', async (bad) => {
    await expect(verifyPassword('anything', bad)).resolves.toBe(false);
  });

  it('needsRehash: ค่าตั้งค่าอ่อนกว่าปัจจุบัน → true', async () => {
    expect(needsRehash('scrypt$16384$8$1$a$b')).toBe(true);
    expect(needsRehash('scrypt$131072$8$1$a$b')).toBe(false);
  });
});
