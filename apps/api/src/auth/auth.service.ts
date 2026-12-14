import { ConflictException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma } from "../generated/prisma/client";
import { PublicUser, RegisterInput } from '@booking/shared';
import { hashPassword } from './password';

const publicUserSelect = {
  id: true,
  email: true,
  name: true,
  role: true
} as const

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService) {}

  async register(input: RegisterInput): Promise<PublicUser> {
    const passwordHash = await hashPassword(input.password)
    try {
      return await this.prisma.user.create({
        data: { 
          email: input.email,
          name: input.name,
          passwordHash
        },
        select: publicUserSelect,
      })
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
        throw new ConflictException("อีเมลนี้ไม่ถูกใช้แล้ว")
      }
      throw(error)
    }
  }
}
