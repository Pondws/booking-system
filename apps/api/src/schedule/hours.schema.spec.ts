import { putHoursSchema } from '@booking/shared';

const h = (weekday: number, openMin: number, closeMin: number) => ({
  weekday,
  openMin,
  closeMin,
});
const parse = (hours: unknown[]) => putHoursSchema.safeParse({ hours });

describe('putHoursSchema', () => {
  describe('ทางปกติ', () => {
    it('รายการว่าง = ปิดทุกวัน', () => {
      expect(parse([])).toMatchObject({ success: true, data: { hours: [] } });
    });

    it('เรียงตามวันและเวลาเริ่ม', () => {
      const r = parse([h(2, 600, 700), h(1, 800, 900), h(1, 600, 700)]);
      expect(r.data?.hours).toEqual([
        h(1, 600, 700),
        h(1, 800, 900),
        h(2, 600, 700),
      ]);
    });

    it('รวมช่วงที่ติดกัน รวมต่อกันหลายช่วงได้', () => {
      const r = parse([h(1, 780, 1200), h(1, 600, 720), h(1, 720, 780)]);
      expect(r.data?.hours).toEqual([h(1, 600, 1200)]);
    });

    it('ส่งมา 4 ช่วงแต่รวมแล้วเหลือ 3 → ผ่าน', () => {
      const r = parse([
        h(1, 0, 60),
        h(1, 60, 120),
        h(1, 180, 240),
        h(1, 300, 360),
      ]);
      expect(r.success).toBe(true);
      expect(r.data?.hours).toHaveLength(3);
    });
  });

  describe('ค่าแปลก', () => {
    it.each([
      ['00:00–24:00', h(1, 0, 1440), true],
      ['เกิน 24:00', h(1, 0, 1441), false],
      ['ติดลบ', h(1, -1, 60), false],
      ['วัน 0', h(0, 600, 700), false],
      ['วัน 8', h(8, 600, 700), false],
      ['ทศนิยม', h(1, 600.5, 700), false],
      ['ปิดเท่ากับเปิด', h(1, 600, 600), false],
      ['ปิดก่อนเปิด', h(1, 700, 600), false],
    ])('%s', (_name, hour, ok) => {
      expect(parse([hour]).success).toBe(ok);
    });
  });

  describe('🛡️ กฎห้ามละเมิด', () => {
    it('ช่วงทับกัน → error ที่ช่วงหลัง', () => {
      const r = parse([h(1, 600, 720), h(1, 700, 800)]);
      expect(r.success).toBe(false);
      expect(r.error?.issues[0]).toMatchObject({
        message: 'ช่วงเวลาทับกัน',
        path: ['hours', 1, 'openMin'],
      });
    });

    it('ทับกันคนละวันไม่นับ', () => {
      expect(parse([h(1, 600, 720), h(2, 700, 800)]).success).toBe(true);
    });

    it('4 ช่วงที่มีช่องว่างทั้งหมด → error', () => {
      const r = parse([
        h(1, 0, 60),
        h(1, 120, 180),
        h(1, 240, 300),
        h(1, 360, 420),
      ]);
      expect(r.error?.issues[0].message).toBe('วันจันทร์มีได้ไม่เกิน 3 ช่วง');
    });

    it('ตัด shopId ที่แนบมาใน body ทิ้ง', () => {
      const r = putHoursSchema.safeParse({
        hours: [{ ...h(1, 600, 700), shopId: 'x' }],
        shopId: 'x',
      });
      expect(r.data).toEqual({ hours: [h(1, 600, 700)] });
    });

    it('เกิน 50 ช่วง → error', () => {
      expect(parse(Array.from({ length: 51 }, () => h(1, 0, 60))).success).toBe(
        false,
      );
    });
  });
});
