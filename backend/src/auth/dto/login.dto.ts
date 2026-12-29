import { ApiProperty } from "@nestjs/swagger";
import {
    IsEmail,
    IsNotEmpty,
    IsString,
} from 'class-validator';
import { Transform } from 'class-transformer';

export class LoginDto{

    @IsString({ message: '이메일은 문자열이어야 합니다.' })
    @IsNotEmpty({ message: '이메일을 작성해 주세요.' })
    @IsEmail({}, { message: '올바른 이메일 형식이 아닙니다.' })
    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim().toLocaleLowerCase() : value,
    )
    @ApiProperty({
        description: '이메일',
        example: 'newuser123@gmail.com',
    })
    email: string;

  @IsString({ message: '비밀번호는 문자열이어야 합니다.' })
  @IsNotEmpty({ message: '비밀번호를 작성해 주세요.' })
  @ApiProperty({
    description: '비밀번호',
    example: 'Abcd1234!',
  })
  password: string;


}