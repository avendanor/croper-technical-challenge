import {
  Injectable,
  Logger,
  OnApplicationBootstrap,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { PRODUCTS_SEED } from './products.seed-data';
import { Product, ProductDocument } from './schemas/product.schema';

/**
 * Seeds demo products for the CATALOG bounded context only (owns its own data).
 * Idempotent: inserts only when the collection is empty.
 */
@Injectable()
export class ProductsSeedService implements OnApplicationBootstrap {
  private readonly logger = new Logger(ProductsSeedService.name);

  constructor(
    @InjectModel(Product.name, 'catalog')
    private readonly productModel: Model<ProductDocument>,
    private readonly config: ConfigService,
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    if (!this.config.get<boolean>('seed.enabled')) return;

    const count = await this.productModel.estimatedDocumentCount();
    if (count > 0) {
      this.logger.log(`Products already present (${count}) → skipping.`);
      return;
    }
    await this.productModel.insertMany(PRODUCTS_SEED);
    this.logger.log(`Seeded ${PRODUCTS_SEED.length} products.`);
  }
}
