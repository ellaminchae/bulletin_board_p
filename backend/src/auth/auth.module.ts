import { Module } from '@nestjs/common';
import { AuthService } from '@src/auth/auth.service';
import { PasswordHasher } from '@nestjs/authentication'

@Module({
  providers: [AuthService, {
    provide: PasswordHasher,  // 이 이름표로 찾으면
    useValue: new PasswordHasher()  // 내가 만든 이 객체를 줘
  }]
})
export class AuthModule {}
