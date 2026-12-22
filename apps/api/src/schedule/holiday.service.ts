import { CreateHolidayInput, Holiday } from "@booking/shared";
import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { fromDbDate, todayIn, toDbDate } from "../common/local-date";
import { Prisma } from "../generated/prisma/client";

const holidaySelect = {
  id: true,
  startDate: true,
  endDate: true,
  note: true,
} satisfies Prisma.HolidaySelect;
type HolidayRow = Prisma.HolidayGetPayload<{ select: typeof holidaySelect }>;

function toHoliday(r: HolidayRow): Holiday {
  return {
    id: r.id,
    startDate: fromDbDate(r.startDate),
    endDate: fromDbDate(r.endDate),
    note: r.note,
  }
};

@Injectable()
export class HolidayService {
  constructor(private readonly prisma: PrismaService) { }

  private async today(shopId: string): Promise<string> {
    const { timezone } = await this.prisma.shop.findUniqueOrThrow({
      where: { id: shopId },
      select: { timezone: true },
    });
    return todayIn(timezone);
  }

  async list(shopId: string): Promise<Holiday[]> {
    const rows = await this.prisma.holiday.findMany({
      where: { shopId, endDate: { gte: toDbDate(await this.today(shopId)) } },
      select: holidaySelect,
      orderBy: [{ startDate: "asc" }, { id: "asc" }],
    });
    return rows.map(toHoliday);
  }

  async create(shopId: string, input: CreateHolidayInput) {
    if (input.endDate < (await this.today(shopId))) {
      throw new BadRequestException(["endDate: วันหยุดนี้ผ่านไปแล้ว"]);
    }
    const row = await this.prisma.holiday.create({
      data: {
        shopId,
        startDate: toDbDate(input.startDate),
        endDate: toDbDate(input.endDate),
        note: input.note || null,
      },
      select: holidaySelect,
    });
    return toHoliday(row);
  }

  async remove(shopId: string, id: string): Promise<void> {
    const { count } = await this.prisma.holiday.deleteMany({
      where: { id, shopId },
    });
    if (count === 0) throw new NotFoundException("ไม่พบวันหยุดนี้");
  }
}
