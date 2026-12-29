import { Post, Controller, Body, HttpCode, UseGuards, Get, Req, Patch } from '@nestjs/common';
import { SignUpDto } from './dto/sign-up.dto';
import { AuthService } from './auth.service';
import { ApiBadRequestResponse, ApiBearerAuth, ApiConflictResponse, ApiCreatedResponse, ApiForbiddenResponse, ApiOkResponse, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { LoginDto } from './dto/login.dto';
import { AuthLoginTokenGuard } from './auth.loginToken.guard';
import type { AuthRequest } from './auth.types'
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { RolesGuard } from './auth.roles.guard';
import { Roles } from './roles.decorator';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('signup')
  @ApiCreatedResponse({ description: '회원가입에 성공하셨습니다.' })
  @ApiBadRequestResponse({ description: '입력값의 형식이 틀렸습니다.' })
  @ApiConflictResponse({ description: '이미 존재하는 이메일 또는 닉네임입니다.' })
  signUp(@Body() dto: SignUpDto) {
    return this.authService.signUp(dto);
  }

  @Post('login')
  @HttpCode(200)
  @ApiOkResponse({description: '로그인에 성공하셨습니다.'})
  @ApiBadRequestResponse({description: '올바른 형식이 아닙니다.'})
  @ApiUnauthorizedResponse({description: '이메일 또는 비밀번호가 틀렸습니다.'})
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  @UseGuards(AuthLoginTokenGuard)
  @Get('check')
  @ApiBearerAuth()
  getCheck(@Req() req:AuthRequest) {
    return req.user;
  }

  @UseGuards(AuthLoginTokenGuard, RolesGuard)
  @Get('admin-check')
  @ApiBearerAuth()
  @Roles('ADMIN')
  @ApiOkResponse({description: 'ADMIN 권한이 확인되었습니다.'})
  @ApiUnauthorizedResponse({description: '로그인이 필요합니다.'})
  @ApiForbiddenResponse({description: '권한이 없습니다.'})
  getAdminCheck(@Req() req:AuthRequest) {
    return req.user;
  }

  @Post('refresh')
  @HttpCode(200)
  @ApiOkResponse({description: '토큰이 재발급되었습니다.'})
  @ApiBadRequestResponse({description: '올바른 형식이 아닙니다.'})
  @ApiUnauthorizedResponse({description: '토큰에 문제가 있습니다.'})
  refresh(@Body() dto: RefreshTokenDto) {
    return this.authService.refresh(dto);
  }

  @Post('logout')
  @HttpCode(200)
  @ApiOkResponse({ description: '로그아웃되었습니다.' })
  @ApiBadRequestResponse({ description: '올바른 형식이 아닙니다.' })
  logout(@Body() dto: RefreshTokenDto) {
    return this.authService.logout(dto);
  }

  @UseGuards(AuthLoginTokenGuard)
  @ApiBearerAuth()
  @Patch('password')
  changePassword(
    @Req() req: AuthRequest,
    @Body() dto: ChangePasswordDto,
  ) {
    return this.authService.changePassword(req.user.sub, dto);
  }
}
