import { Role } from "@src/generated/prisma/client";
import { Request } from 'express'

export interface JwtPayload {
    sub: number;
    role: Role;
}

export interface AuthRequest extends Request {
    user: JwtPayload;
}