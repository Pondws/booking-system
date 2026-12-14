import { registerInputSchema, type PublicUser, type RegisterInput } from '@booking/shared';
import { Body, Controller, Post } from '@nestjs/common';
import { AuthService } from './auth.service';

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) { }

  @Post("register")
  register(@Body({ schema: registerInputSchema }) body: RegisterInput): Promise<PublicUser> {
    return this.auth.register(body);
  }
}
