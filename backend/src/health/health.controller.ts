import { Controller, Get } from '@nestjs/common';
import { InjectConnection } from '@nestjs/mongoose';
import { ApiTags } from '@nestjs/swagger';
import {
  HealthCheck,
  HealthCheckService,
  MongooseHealthIndicator,
} from '@nestjs/terminus';
import { Connection } from 'mongoose';

@ApiTags('health')
@Controller('health')
export class HealthController {
  constructor(
    private readonly health: HealthCheckService,
    private readonly mongoose: MongooseHealthIndicator,
    @InjectConnection('auth') private readonly authConnection: Connection,
    @InjectConnection('catalog') private readonly catalogConnection: Connection,
  ) {}

  @Get()
  @HealthCheck()
  check() {
    // Ping each bounded-context connection independently.
    return this.health.check([
      () =>
        this.mongoose.pingCheck('mongo-auth', {
          connection: this.authConnection,
        }),
      () =>
        this.mongoose.pingCheck('mongo-catalog', {
          connection: this.catalogConnection,
        }),
    ]);
  }
}
