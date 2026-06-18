import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model } from 'mongoose';

import { PaginatedResult } from '../common/dto/pagination-query.dto';
import { MovementsService } from '../movements/movements.service';
import { MovementType } from '../movements/schemas/movement.schema';
import { CreateProductDto } from './dto/create-product.dto';
import { QueryProductDto } from './dto/query-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { Product, ProductDocument } from './schemas/product.schema';

@Injectable()
export class ProductsService {
  constructor(
    @InjectModel(Product.name, 'catalog')
    private readonly productModel: Model<ProductDocument>,
    private readonly movements: MovementsService,
  ) {}

  async create(dto: CreateProductDto, actorEmail: string): Promise<Product> {
    const product = await this.productModel.create(dto);
    await this.movements.record({
      product: product._id,
      productName: product.name,
      userEmail: actorEmail,
      type: MovementType.Creacion,
      quantity: product.stock,
      previousStock: 0,
      newStock: product.stock,
    });
    return product;
  }

  async findAll(query: QueryProductDto): Promise<PaginatedResult<Product>> {
    const { page, limit, category, search } = query;

    const filter: FilterQuery<ProductDocument> = {};
    if (category) filter.category = category;
    if (search) filter.name = { $regex: search, $options: 'i' };

    const skip = (page - 1) * limit;

    // Run the data query and the count in parallel.
    const [data, total] = await Promise.all([
      this.productModel
        .find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.productModel.countDocuments(filter).exec(),
    ]);

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  }

  async findOne(id: string): Promise<Product> {
    const product = await this.productModel.findById(id).exec();
    if (!product) {
      throw new NotFoundException(`Product ${id} not found`);
    }
    return product;
  }

  async update(
    id: string,
    dto: UpdateProductDto,
    actorEmail: string,
  ): Promise<Product> {
    const current = await this.productModel.findById(id).exec();
    if (!current) {
      throw new NotFoundException(`Product ${id} not found`);
    }
    const previousStock = current.stock;

    const product = await this.productModel
      .findByIdAndUpdate(id, dto, { new: true, runValidators: true })
      .exec();

    // Record a movement only when the stock actually changed.
    if (product && product.stock !== previousStock) {
      await this.movements.record({
        product: product._id,
        productName: product.name,
        userEmail: actorEmail,
        type: MovementType.Ajuste,
        quantity: product.stock - previousStock,
        previousStock,
        newStock: product.stock,
      });
    }
    return product as Product;
  }

  async remove(
    id: string,
    actorEmail: string,
  ): Promise<{ deleted: true; id: string }> {
    const product = await this.productModel.findByIdAndDelete(id).exec();
    if (!product) {
      throw new NotFoundException(`Product ${id} not found`);
    }
    await this.movements.record({
      product: product._id,
      productName: product.name,
      userEmail: actorEmail,
      type: MovementType.Eliminacion,
      quantity: -product.stock,
      previousStock: product.stock,
      newStock: 0,
    });
    return { deleted: true, id };
  }
}
