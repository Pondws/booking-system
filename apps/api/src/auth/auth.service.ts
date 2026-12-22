import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma } from '../generated/prisma/client';
import { LoginInput, PublicUser, RegisterInput } from '@booking/shared';
import { hashPassword, needsRehash, verifyPassword } from './password';
import { randomBytes } from 'crypto';
import { generateSessionToken, hashSessionToken } from './session-token';

const publicUserSelect = {
  id: true,
  email: true,
  name: true,
  role: true,
  shopId: true,
} satisfies Prisma.UserSelect;

export const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; //  7 days
const INVALID_LOGIN = 'อีเมลหรือรหัสผ่านไม่ถูกต้อง';

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService) {}
  private readonly dummyHash = hashPassword(randomBytes(60).toString('hex'));

  async register(input: RegisterInput): Promise<PublicUser> {
    const passwordHash = await hashPassword(input.password);
    try {
      return await this.prisma.user.create({
        data: {
          email: input.email,
          name: input.name,
          passwordHash,
        },
        select: publicUserSelect,
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('อีเมลนี้ถูกใช้แล้ว');
      }
      throw error;
    }
  }

  async login(
    input: LoginInput,
  ): Promise<{ user: PublicUser; token: string; expiresAt: Date }> {
    const found = await this.prisma.user.findUnique({
      where: { email: input.email },
      select: { ...publicUserSelect, passwordHash: true },
    });

    const ok = await verifyPassword(
      input.password,
      found?.passwordHash ?? (await this.dummyHash),
    );
    if (!found || !ok) throw new UnauthorizedException(INVALID_LOGIN);

    const { passwordHash, ...user } = found;

    if (needsRehash(passwordHash)) {
      await this.prisma.user.update({
        where: { id: user.id },
        data: { passwordHash: await hashPassword(input.password) },
      });
    }

    const token = generateSessionToken();
    const expiresAt = new Date(Date.now() + SESSION_TTL_MS);
    await this.prisma.session.create({
      data: { tokenHash: hashSessionToken(token), userId: user.id, expiresAt },
    });

    return { user, token, expiresAt };
  }

  async findSessionUser(token: unknown): Promise<PublicUser | null> {
    if (typeof token !== 'string' || token.length !== 43) return null;

    const session = await this.prisma.session.findUnique({
      where: { tokenHash: hashSessionToken(token) },
      select: { expiresAt: true, user: { select: publicUserSelect } },
    });
    if (!session || session.expiresAt <= new Date()) return null;
    return session.user;
  }

  async logout(token: unknown): Promise<void> {
    if (typeof token !== 'string') return;
    await this.prisma.session.deleteMany({
      where: { tokenHash: hashSessionToken(token) },
    });
  }

  async logoutAll(userId: string): Promise<void> {
    if (!userId) throw new Error('logoutAll: userId is required');
    await this.prisma.session.deleteMany({ where: { userId } });
  }
}
