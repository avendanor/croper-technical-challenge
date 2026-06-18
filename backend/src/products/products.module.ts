import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { SecurityModule } from '../common/security/security.module';
import { MovementsModule } from '../movements/movements.module';
import {
  Movement,
  MovementSchema,
} from '../movements/schemas/movement.schema';
import { ProductsController } from './products.controller';
import { ProductsSeedService } from './products-seed.service';
import { ProductsService } from './products.service';
import { Product, ProductSchema } from './schemas/product.schema';

@Module({
  imports: [
    // 'catalog' bounded-context connection (see app.module.ts).
    // Movement model registered here too so the seed can write the initial history.
    MongooseModule.forFeature(
      [
        { name: Product.name, schema: ProductSchema },
        { name: Movement.name, schema: MovementSchema },
      ],
      'catalog',
    ),
    // Self-contained JWT verification so write routes stay protected even if
    // this module is later extracted into its own service.
    SecurityModule,
    // Records a stock movement on every create / update / delete.
    MovementsModule,
  ],
  controllers: [ProductsController],
  providers: [ProductsService, ProductsSeedService],
})
export class ProductsModule {}
