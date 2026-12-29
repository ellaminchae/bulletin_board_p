import { CanActivate, ExecutionContext, ForbiddenException, Injectable, UnauthorizedException } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { ROLES_KEY } from "./roles.decorator";
import { PrismaService } from "@src/prisma/prisma.service"
import { Role } from "@src/generated/prisma/enums";

@Injectable()
export class RolesGuard implements CanActivate {
    
    constructor(
        private readonly reflector: Reflector,
        private readonly prismaService: PrismaService,
    ) {}

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const requireRole = this.reflector.getAllAndOverride<Role>(
            ROLES_KEY,
            [
                context.getHandler(),
                context.getClass()
            ]
        );

        if (!requireRole) return true;

        const {user} = context.switchToHttp().getRequest();
        if (!user) throw new UnauthorizedException(`토큰을 제공해주세요!`);
        const found = await this.prismaService.user.findUnique({ where: { id: user.sub }, select: { role: true } });
        if(!found || found.role !== requireRole) throw new ForbiddenException(`이 작업을 수행할 권한이 없습니다.`);
        return true;
    }
}