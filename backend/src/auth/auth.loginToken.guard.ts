import {
    CanActivate,
    ExecutionContext,
    Injectable,
} from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import { BulletinBoardErrorCode } from '@src/common/bulletinboard-error-code';
import { BulletinBoardException } from '@src/common/bulletinboard-exception.class';
import { AppConfigService } from '@src/config/app-config.service';
import { Request } from 'express';
import { AuthRequest, JwtPayload } from './auth.types';

@Injectable()
export class AuthLoginTokenGuard implements CanActivate {
    constructor(
        private readonly jwtService: JwtService, 
        private readonly appConfig: AppConfigService 
    ) {}

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const request = context.switchToHttp().getRequest<AuthRequest>();
        const token = this.extractTokenFromHeader(request);
        if(!token) {
            throw new BulletinBoardException(BulletinBoardErrorCode.UNAUTHORIZED);  // 토큰 없으면 401
        }
        
        try {
            const payload = await this.jwtService.verifyAsync<JwtPayload>(token, {
                secret: this.appConfig.jwtAccessSecret,
            });
            
            request['user'] = payload;
        } catch {
            throw new BulletinBoardException(BulletinBoardErrorCode.UNAUTHORIZED);  //토큰이 만표되었거나 유효하지 않음
        }

        return true;
    }
    private extractTokenFromHeader(request: Request): string | undefined {
        const [type, token] = request.headers.authorization?.split(' ') ?? [];
        return type === 'Bearer' ? token : undefined;
    }
}