import { Body, Controller, Get, HttpCode, Post, Res } from '@nestjs/common';
import {
  loginInputSchema,
  registerInputSchema,
  type PublicUser,
  type RegisterInput,
  type LoginInput,
} from '@booking/shared';
import type { Response } from 'express';
import { AuthService } from './auth.service';
import { Env } from '../config/env.schema';
import { ConfigService } from '@nestjs/config';
import { CurrentUser, Public } from './decorator';

export const SESSION_COOKIE = "sid";
@Controller('auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly config: ConfigService<Env, true>,
  ) { }

  @Post("register")
  register(@Body({ schema: registerInputSchema }) body: RegisterInput): Promise<PublicUser> {
    return this.auth.register(body);
  }

  @Public()
  @Post("login")
  @HttpCode(200)
  async login(
    @Body({ schema: loginInputSchema }) body: LoginInput,
    @Res({ passthrough: true }) res: Response,
  ): Promise<PublicUser> {
    const { user, token, expiresAt } = await this.auth.login(body);
    res.cookie(SESSION_COOKIE, token, {
      httpOnly: true,
      secure: this.config.get("NODE_ENV", { infer: true }) === "prod",
      sameSite: "lax",
      path: "/",
      expires: expiresAt
    });
    return user;
  }

  @Get("me")
  me(@CurrentUser() user: PublicUser): PublicUser {
    return user;
  }
}
