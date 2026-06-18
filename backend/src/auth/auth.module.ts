import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { SecurityModule } from '../common/security/security.module';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { UsersSeedService } from './users-seed.service';
import { User, UserSchema } from './schemas/user.schema';

@Module({
  imports: [
    // 'auth' bounded-context connection (see app.module.ts).
    MongooseModule.forFeature(
      [{ name: User.name, schema: UserSchema }],
      'auth',
    ),
    SecurityModule,
  ],
  controllers: [AuthController],
  providers: [AuthService, UsersSeedService],
})
export class AuthModule {}
