import { Controller, Get } from "@nestjs/common";

@Controller("secret")
export class SecretController {
  @Get()
  get() {
    return { secret: "ข้อมูลลับของร้าน" }
  }
}