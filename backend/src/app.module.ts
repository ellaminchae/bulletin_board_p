import { Module, NestModule, MiddlewareConsumer } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from '@src/app.controller';
import { AppService } from '@src/app.service';
import { PrismaModule } from '@src/prisma/prisma.module';
import { appConfigModuleOptions } from '@src/config/appconfigmodule-options';
import { APP_FILTER } from '@nestjs/core';
import { BulletinBoardExceptionFilter } from './common/bulletinboard-exception.filter';
import { BulletinBoardMiddleware } from './common/bulletinboard-middleware'

@Module({
  imports: [ConfigModule.forRoot(appConfigModuleOptions), PrismaModule],
  controllers: [AppController],
  providers: [
    AppService,
    { provide: APP_FILTER, useClass: BulletinBoardExceptionFilter },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer
      .apply(BulletinBoardMiddleware)
      .forRoutes('{*splat}');
  }
}