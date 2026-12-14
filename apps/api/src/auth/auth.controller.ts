import { Body, Controller, Get, HttpCode, Post, Req, Res, UnauthorizedException } from '@nestjs/common';
import {
  loginInputSchema,
  registerInputSchema,
  type PublicUser,
  type RegisterInput,
  type LoginInput,
} from '@booking/shared';
import type { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { Env } from '../config/env.schema';
import { ConfigService } from '@nestjs/config';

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
  async me(@Req() req: Request): Promise<PublicUser> {
    const user = await this.auth.findSessionUser(req.cookies?.[SESSION_COOKIE]);
    if (!user) throw new UnauthorizedException();
    return user;
  }
}
