import { Logger, Injectable, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@src/generated/prisma/client.js';
import { PrismaPg } from '@prisma/adapter-pg'; //PostgreSQL 어댑터를 만들려고
import { AppConfigService } from '@src/config/app-config.service'; //타입검사 마치고 통과한 것들 가져와서 씀

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit {
  private readonly logger = new Logger(PrismaService.name);
  constructor(appconfigService: AppConfigService) {
    const adapter = new PrismaPg({
      connectionString: appconfigService.databaseUrl,
    });
    super({
      adapter,
    });
  }
  async onModuleInit() {
    try {
      await this.$connect();
      const result = await this.$queryRaw`SELECT 1`; //DB 연결 되는지 확인하는 쿼리였음 지금은 필요없음.
      this.logger.log('DB에 연결이 되었습니다!');
    } catch (e) {
      this.logger.error('DB에 연결하지 못했습니다...');
      throw e;
    }
  }
}
