import { Injectable } from '@nestjs/common';
import { PasswordHasher } from '@nestjs/authentication';

@Injectable()
export class AuthService {
    constructor(private readonly authPasswordHasher: PasswordHasher) {}
}
