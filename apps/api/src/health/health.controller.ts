import { Controller, Get, ServiceUnavailableException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { HealthResponse } from "@booking/shared";
import { Public } from "../auth/decorators";

@Public()
@Controller("health")
export class HealthController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  async check(): Promise<HealthResponse> {
    const time = new Date().toISOString();
    try {
      await this.prisma.$queryRaw`SELECT 1`;
    } catch {
      throw new ServiceUnavailableException({
        status: "error",
        db: "down",
        time,
      } satisfies HealthResponse);
    }

    return {
      status: "ok",
      db: "up",
      time,
    };
  }
}
