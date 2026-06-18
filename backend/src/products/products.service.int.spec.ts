import { NotFoundException } from '@nestjs/common';
import { MongooseModule, getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { Model } from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

import { ProductsService } from './products.service';
import { Product, ProductDocument, ProductSchema } from './schemas/product.schema';

describe('ProductsService (integration · in-memory MongoDB)', () => {
  let mongod: MongoMemoryServer;
  let moduleRef: TestingModule;
  let service: ProductsService;
  let model: Model<ProductDocument>;

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    moduleRef = await Test.createTestingModule({
      imports: [
        MongooseModule.forRoot(mongod.getUri(), { connectionName: 'catalog' }),
        MongooseModule.forFeature(
          [{ name: Product.name, schema: ProductSchema }],
          'catalog',
        ),
      ],
      providers: [ProductsService],
    }).compile();

    service = moduleRef.get(ProductsService);
    model = moduleRef.get(getModelToken(Product.name, 'catalog'));
  });

  afterEach(async () => {
    await model.deleteMany({});
  });

  afterAll(async () => {
    await moduleRef.close();
    await mongod.stop();
  });

  it('creates a product and reads it back by id', async () => {
    const created = await service.create({
      name: 'Semilla de maíz',
      price: 1000,
      category: 'semillas',
    });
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
      await service.create({ name: `Producto ${i}`, price: i });
    }

    const page1 = await service.findAll({ page: 1, limit: 5 });
    expect(page1.data).toHaveLength(5);
    expect(page1.meta).toMatchObject({ total: 12, page: 1, limit: 5, totalPages: 3 });

    const page3 = await service.findAll({ page: 3, limit: 5 });
    expect(page3.data).toHaveLength(2);
  });

  it('filters by category and by case-insensitive name search', async () => {
    await service.create({ name: 'Urea granulada', price: 1, category: 'fertilizantes' });
    await service.create({ name: 'Semilla maíz', price: 1, category: 'semillas' });

    const byCategory = await service.findAll({ page: 1, limit: 10, category: 'semillas' });
    expect(byCategory.meta.total).toBe(1);

    const bySearch = await service.findAll({ page: 1, limit: 10, search: 'UREA' });
    expect(bySearch.meta.total).toBe(1);
    expect(bySearch.data[0].name).toBe('Urea granulada');
  });

  it('updates a product', async () => {
    const created = await service.create({ name: 'X', price: 1, stock: 5 });
    const id = (created as ProductDocument)._id.toString();

    const updated = await service.update(id, { name: 'X', price: 1, stock: 99 });
    expect(updated.stock).toBe(99);
  });

  it('removes a product', async () => {
    const created = await service.create({ name: 'X', price: 1 });
    const id = (created as ProductDocument)._id.toString();

    await expect(service.remove(id)).resolves.toEqual({ deleted: true, id });
    await expect(service.findOne(id)).rejects.toBeInstanceOf(NotFoundException);
  });
});
