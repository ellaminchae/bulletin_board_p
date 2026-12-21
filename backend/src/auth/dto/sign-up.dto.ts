import { ApiProperty } from "@nestjs/swagger";
import { 
    IsEmail,
    IsNotEmpty,
    IsString,
    Matches,
    MaxLength,
    MinLength,
 } from "class-validator"
import { Transform } from "class-transformer";

export class SignUpDto {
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

    @IsString({ message: '닉네임은 문자열이어야 합니다.' })
    @IsNotEmpty({ message: '닉네임을 작성해 주세요.' })
    @Matches(/^[가-힣a-zA-Z0-9]+$/, {
        message: '닉네임은 한글, 영문, 숫자만 사용할 수 있습니다.',
    })
    @MinLength(2, {
        message: '닉네임은 최소 2자 이상이어야 합니다.',
    })
    @MaxLength(10, {
        message: '닉네임은 최대 10자까지 작성할 수 있습니다.',
    })
    @ApiProperty({
        description: '닉네임',
        example: 'NewUser123',
    })
    nickname: string;

    @IsString({ message: '비밀번호는 문자열이어야 합니다.' })
    @IsNotEmpty({ message: '비밀번호를 작성해 주세요.'})
    @Matches(/^(?=.*[A-Za-z])(?=.*\d)(?=.*[!@#$%^&*])[A-Za-z0-9!@#$%^&*]+$/, {
        message: '영문자와 숫자, 특수문자(!@#$%^&*) 1개 이상이어야 합니다.'
    })
    @MinLength(8, { message: '비밀번호는 최소 8자 이상이어야 합니다.' })
    @MaxLength(16, { message: '비밀번호는 최대 16자리까지 작성할 수 있습니다.' })
    @ApiProperty({
        description: '비밀번호',
        example: 'Abcd1234!'
    })
    password: string;
}