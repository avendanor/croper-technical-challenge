import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { SecurityModule } from '../common/security/security.module';
import { MovementsController } from './movements.controller';
import { MovementsService } from './movements.service';
import { Movement, MovementSchema } from './schemas/movement.schema';

@Module({
  imports: [
    MongooseModule.forFeature(
      [{ name: Movement.name, schema: MovementSchema }],
      'catalog',
    ),
    SecurityModule,
  ],
  controllers: [MovementsController],
  providers: [MovementsService],
  exports: [MovementsService],
})
export class MovementsModule {}
