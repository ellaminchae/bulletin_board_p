import { Injectable } from '@nestjs/common';
import { Prisma } from '@src/generated/prisma/client';
import { PrismaService } from '@src/prisma/prisma.service';
import { PasswordHasher } from '@nestjs/authentication';
import { BulletinBoardException } from '@src/common/bulletinboard-exception.class';
import { SignUpDto } from './dto/sign-up.dto';
import { BulletinBoardErrorCode } from '@src/common/bulletinboard-error-code';

@Injectable()
export class AuthService {
  constructor(
    private readonly authPasswordHasher: PasswordHasher,
    private readonly prisma: PrismaService,
  ) {}

  async signUp(dto: SignUpDto) {
    const emailUser = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    if (emailUser)
      throw new BulletinBoardException(
        BulletinBoardErrorCode.EMAIL_ALREADY_EXISTS,
      );

    const nicknameUser = await this.prisma.user.findUnique({
      where: { nickname: dto.nickname },
    });
    if (nicknameUser)
      throw new BulletinBoardException(
        BulletinBoardErrorCode.NICKNAME_ALREADY_EXISTS,
      );

    const hashedPassword = await this.authPasswordHasher.hash(dto.password);

    try {
      return await this.prisma.user.create({
        data: {
          email: dto.email,
          nickname: dto.nickname,
          passwordHash: hashedPassword,
        },
        select: { id: true, email: true, nickname: true },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new BulletinBoardException(
          BulletinBoardErrorCode.EMAIL_ALREADY_EXISTS,
        );
      }
      throw error;
    }
  }
}
