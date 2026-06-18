import { NotFoundException } from '@nestjs/common';
import { MongooseModule, getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { Model } from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

import { MovementsService } from '../movements/movements.service';
import {
  Movement,
  MovementDocument,
  MovementSchema,
  MovementType,
} from '../movements/schemas/movement.schema';
import { ProductsService } from './products.service';
import { Product, ProductDocument, ProductSchema } from './schemas/product.schema';

const ACTOR = 'admin@agro.com';

describe('ProductsService (integration · in-memory MongoDB)', () => {
  let mongod: MongoMemoryServer;
  let moduleRef: TestingModule;
  let service: ProductsService;
  let model: Model<ProductDocument>;
  let movementModel: Model<MovementDocument>;

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    moduleRef = await Test.createTestingModule({
      imports: [
        MongooseModule.forRoot(mongod.getUri(), { connectionName: 'catalog' }),
        MongooseModule.forFeature(
          [
            { name: Product.name, schema: ProductSchema },
            { name: Movement.name, schema: MovementSchema },
          ],
          'catalog',
        ),
      ],
      providers: [ProductsService, MovementsService],
    }).compile();

    service = moduleRef.get(ProductsService);
    model = moduleRef.get(getModelToken(Product.name, 'catalog'));
    movementModel = moduleRef.get(getModelToken(Movement.name, 'catalog'));
  });

  afterEach(async () => {
    await model.deleteMany({});
    await movementModel.deleteMany({});
  });

  afterAll(async () => {
    await moduleRef.close();
    await mongod.stop();
  });

  it('creates a product and reads it back by id', async () => {
    const created = await service.create(
      { name: 'Semilla de maíz', price: 1000, category: 'semillas' },
      ACTOR,
    );
    const id = (created as ProductDocument)._id.toString();

    const found = await service.findOne(id);
    expect(found.name).toBe('Semilla de maíz');
    expect(found.isActive).toBe(true);
  });

  it('throws NotFound for a missing product', async () => {
    await expect(service.findOne('6a323370311c41819418a345')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('paginates with correct meta', async () => {
    for (let i = 0; i < 12; i++) {
      await service.create({ name: `Producto ${i}`, price: i }, ACTOR);
    }

    const page1 = await service.findAll({ page: 1, limit: 5 });
    expect(page1.data).toHaveLength(5);
    expect(page1.meta).toMatchObject({ total: 12, page: 1, limit: 5, totalPages: 3 });

    const page3 = await service.findAll({ page: 3, limit: 5 });
    expect(page3.data).toHaveLength(2);
  });

  it('filters by category and by case-insensitive name search', async () => {
    await service.create({ name: 'Urea granulada', price: 1, category: 'fertilizantes' }, ACTOR);
    await service.create({ name: 'Semilla maíz', price: 1, category: 'semillas' }, ACTOR);

    const byCategory = await service.findAll({ page: 1, limit: 10, category: 'semillas' });
    expect(byCategory.meta.total).toBe(1);

    const bySearch = await service.findAll({ page: 1, limit: 10, search: 'UREA' });
    expect(bySearch.meta.total).toBe(1);
    expect(bySearch.data[0].name).toBe('Urea granulada');
  });

  it('updates a product', async () => {
    const created = await service.create({ name: 'X', price: 1, stock: 5 }, ACTOR);
    const id = (created as ProductDocument)._id.toString();

    const updated = await service.update(id, { name: 'X', price: 1, stock: 99 }, ACTOR);
    expect(updated.stock).toBe(99);
  });

  it('removes a product', async () => {
    const created = await service.create({ name: 'X', price: 1 }, ACTOR);
    const id = (created as ProductDocument)._id.toString();

    await expect(service.remove(id, ACTOR)).resolves.toEqual({ deleted: true, id });
    await expect(service.findOne(id)).rejects.toBeInstanceOf(NotFoundException);
  });

  // ----- movements integration -----

  it('records a creacion movement when a product is created', async () => {
    await service.create({ name: 'Abono', price: 10, stock: 40 }, ACTOR);

    const movements = await movementModel.find().exec();
    expect(movements).toHaveLength(1);
    expect(movements[0]).toMatchObject({
      type: MovementType.Creacion,
      quantity: 40,
      previousStock: 0,
      newStock: 40,
      userEmail: ACTOR,
      productName: 'Abono',
    });
  });

  it('records an ajuste movement with the signed delta only when stock changes', async () => {
    const created = await service.create({ name: 'Abono', price: 10, stock: 40 }, ACTOR);
    const id = (created as ProductDocument)._id.toString();

    // Stock change -> records a movement.
    await service.update(id, { name: 'Abono', price: 10, stock: 25 }, ACTOR);
    // No stock change -> does NOT record a movement.
    await service.update(id, { name: 'Abono Plus', price: 12, stock: 25 }, ACTOR);

    const adjustments = await movementModel.find({ type: MovementType.Ajuste }).exec();
    expect(adjustments).toHaveLength(1);
    expect(adjustments[0]).toMatchObject({ quantity: -15, previousStock: 40, newStock: 25 });
  });

  it('records an eliminacion movement when a product is removed', async () => {
    const created = await service.create({ name: 'Abono', price: 10, stock: 30 }, ACTOR);
    const id = (created as ProductDocument)._id.toString();

    await service.remove(id, ACTOR);

    const removals = await movementModel.find({ type: MovementType.Eliminacion }).exec();
    expect(removals).toHaveLength(1);
    expect(removals[0]).toMatchObject({ quantity: -30, previousStock: 30, newStock: 0 });
  });
});
