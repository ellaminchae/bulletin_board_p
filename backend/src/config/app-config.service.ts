import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

@Injectable()
export class AppConfigService {
    constructor(private configService: ConfigService) {}

    get nodeEnv(){
        return this.configService.getOrThrow<string>('NODE_ENV');
    }

    get port(){
        return this.configService.getOrThrow<number>('PORT');
    }

    get databaseUrl(){
        return this.configService.getOrThrow<string>('DATABASE_URL');
    }

    get host(){
        return this.configService.getOrThrow<string>('HOST');
    }

    get frontUrl(){
        return this.configService.getOrThrow<string>('FRONT_URL');
    }
} 