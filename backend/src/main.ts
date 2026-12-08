import { NestFactory } from '@nestjs/core';
import { AppModule } from '@src/app.module';
import { ConfigService } from '@nestjs/config';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService); //창구
  const port = configService.getOrThrow<number>('PORT')
  await app.listen(port);
}
void bootstrap();
