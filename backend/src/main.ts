import { NestFactory } from '@nestjs/core';
import { AppModule } from '@src/app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ValidationPipe } from '@nestjs/common';
import { ValidationError } from 'class-validator';
import { BulletinBoardException } from '@src/common/bulletinboard-exception.class';
import { BulletinBoardSuccessInterceptor } from '@src/common/bulletinboard-success.interceptor';
import { BulletinBoardExceptionFilter } from '@src/common/bulletinboard-exception.filter';
import * as winston from 'winston';
import { WinstonModule, utilities } from 'nest-winston';
import { AppConfigService } from './config/app-config.service';
import { BulletinBoardErrorCode } from './common/bulletinboard-error-code';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    logger: WinstonModule.createLogger({
      transports: [
        new winston.transports.Console({
          level: 'info',
          format: winston.format.combine(
            winston.format.timestamp(),
            utilities.format.nestLike('Bulletin Board', {
              colors: true,
              prettyPrint: true,
              processId: true,
              appName: true,
            }),
          ),
        }),

        new winston.transports.File({  //log 기록 남기기
          filename: 'logs/bulletinboard.log', 
          level: 'info',
          format: winston.format.combine(
            winston.format.timestamp(),
            winston.format.json(),
          )
        }),

      ],
    }),
  });
  const appconfigService = app.get(AppConfigService); //창구
  const port = appconfigService.port; //설정값으로 port번호를 변경하려고 변수로 .env에서 포트번호를 전달받는다.
  const host = appconfigService.host; //swagger 연결 주소
  const frontUrl = appconfigService.frontUrl;

  //swagger 기본 연결
  const config = new DocumentBuilder()
    .setTitle('게시판 API 문서')
    .setDescription('문서만 보고 api에서 일어날 수 있는 error를 알 수 있다.')
    .setVersion('1.0')
    //.addCookieAuth()    //인증요구사항 없어서 일단 주석처리함
    .addServer(host)
    .build();

  const document = SwaggerModule.createDocument(app, config);

  SwaggerModule.setup('api', app, document, {
    swaggerOptions: { persistAuthorization: true },
  });

  app.useGlobalPipes(
    //파이프 등록
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      exceptionFactory: (errors: ValidationError[]) => {
        const messages = errors.flatMap((error) =>
          Object.values(error.constraints ?? {}).map((message) => ({
            field: error.property,
            message,
          })),
        );
        return new BulletinBoardException(BulletinBoardErrorCode.BAD_REQUEST, undefined, messages);    // 1.에러 종류, 2.에러 원인, 3.상세 오류 메시지
      },
    }),
  );

  app.useGlobalFilters(new BulletinBoardExceptionFilter()); //필터 등록

  app.useGlobalInterceptors(new BulletinBoardSuccessInterceptor()); //인터셉터 등록

  app.enableCors({
    origin: frontUrl,
  });

  await app.listen(port); //서버 켜짐
}
void bootstrap();
