import { ApiProperty } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

export class ChangePasswordDto {
  @IsString({ message: '현재 비밀번호는 문자열이어야 합니다.' })
  @IsNotEmpty({ message: '현재 비밀번호를 작성해 주세요.' })
  @ApiProperty({
    description: '현재 비밀번호',
    example: 'Abcd1234!',
  })
  currentPassword: string;

  @IsString({ message: '새 비밀번호는 문자열이어야 합니다.' })
  @IsNotEmpty({ message: '새 비밀번호를 작성해 주세요.' })
  @Matches(/^(?=.*[A-Za-z])(?=.*\d)(?=.*[!@#$%^&*])[A-Za-z0-9!@#$%^&*]+$/, {
    message: '영문자와 숫자, 특수문자(!@#$%^&*) 1개 이상이어야 합니다.',
  })
  @MinLength(8, { message: '비밀번호는 최소 8자 이상이어야 합니다.' })
  @MaxLength(16, { message: '비밀번호는 최대 16자리까지 작성할 수 있습니다.' })
  @ApiProperty({
    description: '새 비밀번호',
    example: 'Newpass123!',
  })
  newPassword: string;
}