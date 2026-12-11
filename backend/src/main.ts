import { NestFactory } from '@nestjs/core';
import { AppModule } from '@src/app.module';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ValidationPipe } from '@nestjs/common';
import { BulletinBoardException } from '@src/common/bulletinboard-exception.class';
import { BulletinBoardSuccessInterceptor } from '@src/common/bulletinboard-success.interceptor';
import { BulletinBoardExceptionFilter } from '@src/common/bulletinboard-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService); //창구
  const port = configService.getOrThrow<number>('PORT'); //설정값으로 port번호를 변경하려고 변수로 .env에서 포트번호를 전달받는다.
  const host = configService.getOrThrow<string>('HOST'); //swagger 연결 주소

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
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      exceptionFactory: () => new BulletinBoardException('BAD_REQUEST'),
    }),
  );

  app.useGlobalFilters(new BulletinBoardExceptionFilter());

  app.useGlobalInterceptors(new BulletinBoardSuccessInterceptor());

  await app.listen(port);
}
void bootstrap();
