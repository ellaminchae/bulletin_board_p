import { Injectable } from '@nestjs/common';
import { Prisma, Role } from '@src/generated/prisma/client';
import { PrismaService } from '@src/prisma/prisma.service';
import { PasswordHasher } from '@nestjs/authentication';
import { BulletinBoardException } from '@src/common/bulletinboard-exception.class';
import { SignUpDto } from './dto/sign-up.dto';
import { LoginDto } from './dto/login.dto';
import { BulletinBoardErrorCode } from '@src/common/bulletinboard-error-code';
import { JwtService } from '@nestjs/jwt'
import { AppConfigService } from '@src/config/app-config.service';
import { createHash, randomUUID,  } from 'node:crypto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { JwtPayload } from './auth.types';
import { ChangePasswordDto } from './dto/change-password.dto';

type PrismaDriverAdapterMeta = {
  driverAdapterError?: {
    cause?: {
      constraint?: {
        index?: string;
      };
    };
  };
};
@Injectable()
export class AuthService {
  constructor(
    private readonly authPasswordHasher: PasswordHasher,
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly appConfig: AppConfigService,
  ) {}

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({
        where: { email: dto.email },
    });
    const isValid = await this.authPasswordHasher.verify(
        dto.password, user?.passwordHash
    );
    if (!user || !isValid) throw new BulletinBoardException(BulletinBoardErrorCode.LOGIN_ERROR);
    return this.issueTokens(user.id, user.role);
  }

  private async issueTokens(userId: number, role: Role) {
    const payload = { sub: userId, role };

    //Access Token 발급
    const accessToken = await this.jwtService.signAsync(payload, {
      secret: this.appConfig.jwtAccessSecret,
      expiresIn: this.appConfig.jwtAccessTtl,
    });
    //Refresh Token 발급
    const refreshToken = await this.jwtService.signAsync(
      {
        ...payload, 
        jti: randomUUID(),
      },{
      secret: this.appConfig.jwtRefreshSecret,
      expiresIn: this.appConfig.jwtRefreshTtl,
    });

    // Refresh Token 만료 시간 가져오기
    const { exp } = this.jwtService.decode<{ exp: number }>(refreshToken);

    await this.prisma.refreshToken.create({ //DB에 새 토큰 기록 생성
      data: {
        tokenHash: this.hashToken(refreshToken),  //원본 토큰을 해시로 변환
        expiresAt: new Date(exp * 1000),  //만료 시간을 Date 형식으로 변환
        userId,   //토큰 소유자 번호 저장
      },
    });

    return { accessToken, refreshToken }
  }

  private hashToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }

  async refresh(dto: RefreshTokenDto) {
    let payload: JwtPayload;

    try {
      payload = await this.jwtService.verifyAsync<JwtPayload>(
        dto.refreshToken,
        {
          secret: this.appConfig.jwtRefreshSecret,
        },
      );
    } catch {
      throw new BulletinBoardException(
        BulletinBoardErrorCode.UNAUTHORIZED,
      )
    }

    const { count } = await this.prisma.refreshToken.deleteMany({
      where: { tokenHash: this.hashToken(dto.refreshToken) },
    });
    if (count === 0) throw new BulletinBoardException(BulletinBoardErrorCode.UNAUTHORIZED,);

    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
    });

    if (!user) throw new BulletinBoardException(BulletinBoardErrorCode.UNAUTHORIZED,);

    return this.issueTokens(user.id, user.role);
  }

  async logout(dto: RefreshTokenDto): Promise<void> {
    await this.prisma.refreshToken.deleteMany({
      where: {tokenHash: this.hashToken(dto.refreshToken)},
    });
  }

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
        const meta = error.meta as PrismaDriverAdapterMeta | undefined;
        const target = meta?.driverAdapterError?.cause?.constraint?.index;

        if (target === 'User_email_key') {
          throw new BulletinBoardException(
            BulletinBoardErrorCode.EMAIL_ALREADY_EXISTS,
          );
        } else if (target === 'User_nickname_key') {
          throw new BulletinBoardException(
            BulletinBoardErrorCode.NICKNAME_ALREADY_EXISTS,
          );
        }
      }
      throw error;
    }
  }

  async changePassword(userId: number, dto: ChangePasswordDto) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });
    if (!user) throw new BulletinBoardException(BulletinBoardErrorCode.UNAUTHORIZED);

    const isValid = await this.authPasswordHasher.verify(
      dto.currentPassword, user.passwordHash,
    );
    if (!isValid) throw new BulletinBoardException(BulletinBoardErrorCode.CURRENT_PASSWORD_MISMATCH);
    
    const passwordHash = await this.authPasswordHasher.hash(dto.newPassword);

    await this.prisma.$transaction([
      this.prisma.user.update({
        where: { id: userId },
        data: { passwordHash },
      }),
      this.prisma.refreshToken.deleteMany({
        where: { userId },
      }),
    ]);

    return this.issueTokens(user.id, user.role);
  }
}
