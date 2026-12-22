import { Module } from '@nestjs/common';
import { AuthService } from '@src/auth/auth.service';
import { PasswordHasher } from '@nestjs/authentication';
import { AuthController } from './auth.controller';
import { PrismaModule } from '@src/prisma/prisma.module';
import { JwtModule } from '@nestjs/jwt'

@Module({
  imports: [
    PrismaModule,
    JwtModule.register({}),
  ],
  providers: [
    AuthService,
    {
      provide: PasswordHasher, // 이 이름표로 찾으면
      useValue: new PasswordHasher(), // 내가 만든 이 객체를 줘
    },
  ],
  controllers: [AuthController],
})
export class AuthModule {}
