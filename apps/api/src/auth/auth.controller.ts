import {
  Body,
  Controller,
  Get,
  HttpCode,
  Post,
  Req,
  Res,
} from '@nestjs/common';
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
import { CurrentUser, Public } from './decorators';
import { Throttle } from '@nestjs/throttler';

export const SESSION_COOKIE = 'sid';
const AUTH_LIMIT = { default: { limit: 5, ttl: 60_000 } };
@Controller('auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly config: ConfigService<Env, true>,
  ) {}

  private cookieOptions() {
    return {
      httpOnly: true,
      secure: this.config.get('NODE_ENV', { infer: true }) === 'production',
      sameSite: 'lax' as const,
      path: '/',
    };
  }

  @Public()
  @Throttle(AUTH_LIMIT)
  @Post('register')
  register(
    @Body({ schema: registerInputSchema }) body: RegisterInput,
  ): Promise<PublicUser> {
    return this.auth.register(body);
  }

  @Public()
  @Throttle(AUTH_LIMIT)
  @Post('login')
  @HttpCode(200)
  async login(
    @Body({ schema: loginInputSchema }) body: LoginInput,
    @Res({ passthrough: true }) res: Response,
  ): Promise<PublicUser> {
    const { user, token, expiresAt } = await this.auth.login(body);
    res.cookie(SESSION_COOKIE, token, {
      ...this.cookieOptions(),
      expires: expiresAt,
    });
    return user;
  }

  @Get('me')
  me(@CurrentUser() user: PublicUser): PublicUser {
    return user;
  }

  @Post('logout')
  @HttpCode(204)
  async logout(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<void> {
    await this.auth.logout(req.cookies?.[SESSION_COOKIE]);
    res.clearCookie(SESSION_COOKIE, this.cookieOptions());
  }

  @Post('logout-all')
  @HttpCode(204)
  async logoutAll(
    @CurrentUser() user: PublicUser,
    @Res({ passthrough: true }) res: Response,
  ): Promise<void> {
    await this.auth.logoutAll(user.id);
    res.clearCookie(SESSION_COOKIE, this.cookieOptions());
  }
}
