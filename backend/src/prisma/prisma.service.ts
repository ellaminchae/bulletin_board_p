import { Injectable, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '../generated/prisma/client.js';
import { ConfigService } from '@nestjs/config';     //.env의 DB 주소를 꺼낼거임
import { PrismaPg } from '@prisma/adapter-pg';      //PostgreSQL 어댑터를 만들려고

@Injectable()
export class PrismaService 
    extends PrismaClient
    implements OnModuleInit 
{
    constructor(configService: ConfigService){
        const adapter = new PrismaPg({
            connectionString: configService.getOrThrow<string>('DATABASE_URL')
        })
        super({
            adapter: adapter
        })
    }
    async onModuleInit() {
        await this.$connect();
    }
}
