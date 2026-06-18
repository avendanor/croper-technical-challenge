import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

/**
 * Thin wrapper over Passport's 'jwt' strategy.
 * Applied explicitly on the routes we want to protect (write operations).
 */
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}
