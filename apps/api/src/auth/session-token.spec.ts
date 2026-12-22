import { generateSessionToken, hashSessionToken } from './session-token';

describe('session toke', () => {
  it('token ยาว 43 ตัวอักษร (32 byte แบบ base64url)', () => {
    expect(generateSessionToken()).toMatch(/^[A-Za-z0-9_-]{43}$/);
  });

  it('สุ่ม 1,000 ครั้งไม่ซ้ำกันเลย', () => {
    const token = new Set(Array.from({ length: 1000 }, generateSessionToken));
    expect(token.size).toBe(1000);
  });

  it('hash เดิมทุกครั้งสำหรับ token เดียวกัน (จึงใช้ค้นหาใน DB ได้)', () => {
    const t = generateSessionToken();
    expect(hashSessionToken(t)).toBe(hashSessionToken(t));
  });

  it('hash ไม่เหมือน token', () => {
    const t = generateSessionToken();
    expect(hashSessionToken(t)).not.toBe(t);
  });
});
