import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model } from 'mongoose';

import { PaginatedResult } from '../common/dto/pagination-query.dto';
import { QueryMovementDto } from './dto/query-movement.dto';
import { Movement, MovementDocument } from './schemas/movement.schema';

export interface RecordMovementInput {
  product: unknown;
  productName: string;
  userEmail: string;
  type: Movement['type'];
  quantity: number;
  previousStock: number;
  newStock: number;
}

@Injectable()
export class MovementsService {
  constructor(
    @InjectModel(Movement.name, 'catalog')
    private readonly movementModel: Model<MovementDocument>,
  ) {}

  /** Persists a stock movement. Called by ProductsService on every stock change. */
  record(input: RecordMovementInput): Promise<Movement> {
    return this.movementModel.create(input);
  }

  async findAll(query: QueryMovementDto): Promise<PaginatedResult<Movement>> {
    const { page, limit, productId } = query;

    const filter: FilterQuery<MovementDocument> = {};
    if (productId) filter.product = productId;

    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
      this.movementModel
        .find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.movementModel.countDocuments(filter).exec(),
    ]);

    return {
      data,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) || 1 },
    };
  }
}
