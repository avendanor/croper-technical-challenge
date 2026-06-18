import {
  Injectable,
  Logger,
  OnApplicationBootstrap,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import * as bcrypt from 'bcryptjs';
import { Model } from 'mongoose';

import { Role } from '../common/enums/role.enum';
import { User, UserDocument } from './schemas/user.schema';

/**
 * Seeds demo users for the AUTH bounded context only (owns its own data).
 * Idempotent: a user is created only if its email does not already exist.
 */
@Injectable()
export class UsersSeedService implements OnApplicationBootstrap {
  private readonly logger = new Logger(UsersSeedService.name);

  constructor(
    @InjectModel(User.name, 'auth')
    private readonly userModel: Model<UserDocument>,
    private readonly config: ConfigService,
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    if (!this.config.get<boolean>('seed.enabled')) return;

    const users = [
      { email: 'admin@agro.com', password: 'secret123', name: 'Admin Agro', role: Role.Admin },
      { email: 'user@agro.com', password: 'secret123', name: 'Usuario Demo', role: Role.User },
    ];

    for (const u of users) {
      if (await this.userModel.exists({ email: u.email })) continue;
      await this.userModel.create({
        ...u,
        password: await bcrypt.hash(u.password, 10),
      });
      this.logger.log(`Seeded user: ${u.email} (${u.role})`);
    }
  }
}
