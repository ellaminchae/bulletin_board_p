import { Logger, Injectable, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@src/generated/prisma/client.js';
import { ConfigService } from '@nestjs/config';     //.env의 DB 주소를 꺼낼거임
import { PrismaPg } from '@prisma/adapter-pg';      //PostgreSQL 어댑터를 만들려고

@Injectable()
export class PrismaService 
    extends PrismaClient
    implements OnModuleInit 
{
    private readonly logger = new Logger(PrismaService.name);
    constructor(configService: ConfigService){
        const adapter = new PrismaPg({
            connectionString: configService.getOrThrow<string>('DATABASE_URL')
        })
        super({
            adapter
        })
    }
    async onModuleInit() {
        try {
            await this.$connect();
            const result = await this.$queryRaw`SELECT 1`;
            this.logger.log('DB에 연결이 되었습니다!');
        } catch (e) {
            this.logger.error('DB에 연결하지 못했습니다...');
            throw e;
        }
    }
}
