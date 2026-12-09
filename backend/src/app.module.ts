import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from '@src/app.controller';
import { AppService } from '@src/app.service';
import { PrismaModule } from '@src/prisma/prisma.module';
import { appConfigModuleOptions } from '@src/config/appconfigmodule-options';


@Module({
  imports: [
    ConfigModule.forRoot(appConfigModuleOptions),
    PrismaModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
