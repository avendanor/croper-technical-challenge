import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { SecurityModule } from '../common/security/security.module';
import { ProductsController } from './products.controller';
import { ProductsSeedService } from './products-seed.service';
import { ProductsService } from './products.service';
import { Product, ProductSchema } from './schemas/product.schema';

@Module({
  imports: [
    // 'catalog' bounded-context connection (see app.module.ts).
    MongooseModule.forFeature(
      [{ name: Product.name, schema: ProductSchema }],
      'catalog',
    ),
    // Self-contained JWT verification so write routes stay protected even if
    // this module is later extracted into its own service.
    SecurityModule,
  ],
  controllers: [ProductsController],
  providers: [ProductsService, ProductsSeedService],
})
export class ProductsModule {}
