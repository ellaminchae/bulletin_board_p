import { CanActivate, ExecutionContext, Injectable } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { ROLES_KEY } from "./roles.decorator";
import { PrismaService } from "@src/prisma/prisma.service"
import { Role } from "@src/generated/prisma/enums";
import { BulletinBoardException } from "@src/common/bulletinboard-exception.class";
import { BulletinBoardErrorCode } from "@src/common/bulletinboard-error-code";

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
        if (!user) throw new BulletinBoardException(BulletinBoardErrorCode.UNAUTHORIZED);
        const found = await this.prismaService.user.findUnique({ where: { id: user.sub }, select: { role: true } });
        if(!found || found.role !== requireRole) throw new BulletinBoardException(BulletinBoardErrorCode.FORBIDDEN);
        return true;
    }
}