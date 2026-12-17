import { Logger, Injectable, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@src/generated/prisma/client.js';
import { PrismaPg } from '@prisma/adapter-pg'; //PostgreSQL 어댑터를 만들려고
import { AppConfigService } from '@src/config/app-config.service'; //타입검사 마치고 통과한 것들 가져와서 씀
import { setTimeout as sleep } from 'node:timers/promises';

const RETRY_COUNT_MAX = 10; // 최대 시도 횟수 (첫 시도 포함, 재시도는 9번)
const FIRST_WAIT_TIME_MS = 1000; // 첫 실패 뒤 기다리는 시간
const WAIT_TIME_ADD_MS = 2000; // 재시도할 때마다 늘어나는 대기 시간 (선형 백오프)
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
    for (let i = 1; i <= RETRY_COUNT_MAX; i++) {
      try {
        await this.$queryRaw`SELECT 1`;
        this.logger.log('DB 연결 성공!');
        return;
      } catch (error) {
        if (i === RETRY_COUNT_MAX) {
          this.logger.error('최종 연결 실패...');
          throw error;
        }
        // 이번 대기 시간 계산: 1초, 3초, 5초 … 로 늘어남
        const nowWaitTimes = FIRST_WAIT_TIME_MS + (i - 1) * WAIT_TIME_ADD_MS;
        // 재시도 예정 경고 로그
        this.logger.warn(
          `${i}번 시도, ${RETRY_COUNT_MAX}번이 최대 시도 횟수, ${nowWaitTimes / 1000}초 뒤 재시도`,
        );
        // 다음 시도 전까지 기다리기
        await sleep(nowWaitTimes);
      }
    }
  }
}
