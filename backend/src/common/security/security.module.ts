import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';

import { JwtStrategy } from './jwt.strategy';

/**
 * Self-contained security/auth-verification kernel.
 *
 * Any module that needs to PROTECT routes (or any future microservice that needs
 * to verify tokens) imports this module — it registers the Passport 'jwt'
 * strategy and exposes JwtService (for signing). It has ZERO dependency on the
 * user persistence layer, so it can travel with a service when it's extracted.
 */
@Module({
  imports: [
    PassportModule,
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.get<string>('jwt.secret'),
        signOptions: { expiresIn: config.get<string>('jwt.expiresIn') },
      }),
    }),
  ],
  providers: [JwtStrategy],
  exports: [JwtModule, PassportModule],
})
export class SecurityModule {}
