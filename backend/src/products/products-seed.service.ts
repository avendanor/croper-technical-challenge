import {
  Injectable,
  Logger,
  OnApplicationBootstrap,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import {
  Movement,
  MovementDocument,
  MovementType,
} from '../movements/schemas/movement.schema';
import { PRODUCTS_SEED } from './products.seed-data';
import { Product, ProductDocument } from './schemas/product.schema';

/**
 * Seeds demo products for the CATALOG bounded context only (owns its own data).
 * Idempotent: inserts only when the collection is empty. Also seeds a "creacion"
 * movement per product so the history view is not empty on first run.
 */
@Injectable()
export class ProductsSeedService implements OnApplicationBootstrap {
  private readonly logger = new Logger(ProductsSeedService.name);

  constructor(
    @InjectModel(Product.name, 'catalog')
    private readonly productModel: Model<ProductDocument>,
    @InjectModel(Movement.name, 'catalog')
    private readonly movementModel: Model<MovementDocument>,
    private readonly config: ConfigService,
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    if (!this.config.get<boolean>('seed.enabled')) return;

    const count = await this.productModel.estimatedDocumentCount();
    if (count > 0) {
      this.logger.log(`Products already present (${count}) → skipping.`);
      return;
    }

    const products = await this.productModel.insertMany(PRODUCTS_SEED);
    await this.movementModel.insertMany(
      products.map((p) => ({
        product: p._id,
        productName: p.name,
        userEmail: 'admin@agro.com',
        type: MovementType.Creacion,
        quantity: p.stock,
        previousStock: 0,
        newStock: p.stock,
      })),
    );
    this.logger.log(`Seeded ${products.length} products and their movements.`);
  }
}
