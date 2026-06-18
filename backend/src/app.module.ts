import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';

import configuration from './config/configuration';
import { validationSchema } from './config/validation';
import { AuthModule } from './auth/auth.module';
import { HealthModule } from './health/health.module';
import { MovementsModule } from './movements/movements.module';
import { ProductsModule } from './products/products.module';

@Module({
  imports: [
    // Global config: load .env (host runs) + validate everything up front.
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      load: [configuration],
      validationSchema,
      validationOptions: { abortEarly: false },
    }),

    // Database-per-context: one named Mongoose connection per bounded context.
    // Both can point to the same instance today; split the URIs to split the DBs.
    MongooseModule.forRootAsync({
      connectionName: 'auth',
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        uri: config.get<string>('mongo.authUri'),
      }),
    }),
    MongooseModule.forRootAsync({
      connectionName: 'catalog',
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        uri: config.get<string>('mongo.catalogUri'),
      }),
    }),

    AuthModule,
    HealthModule,
    MovementsModule,
    ProductsModule,
  ],
})
export class AppModule {}
