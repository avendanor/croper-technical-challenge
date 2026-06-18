import { MovementsService } from './movements.service';
import { MovementType } from './schemas/movement.schema';

describe('MovementsService (unit)', () => {
  it('record() delegates to model.create with the given input', async () => {
    const model = { create: jest.fn().mockResolvedValue({ _id: '1' }) };
    const service = new MovementsService(model as never);

    const input = {
      product: 'p1',
      productName: 'Abono',
      userEmail: 'admin@agro.com',
      type: MovementType.Creacion,
      quantity: 40,
      previousStock: 0,
      newStock: 40,
    };
    await service.record(input);

    expect(model.create).toHaveBeenCalledWith(input);
  });

  it('findAll() filters by productId and returns paginated meta', async () => {
    const docs = [{ productName: 'Abono' }];
    const queryChain: Record<string, jest.Mock> = {
      sort: jest.fn(() => queryChain),
      skip: jest.fn(() => queryChain),
      limit: jest.fn(() => queryChain),
      exec: jest.fn().mockResolvedValue(docs),
    };
    const model = {
      find: jest.fn(() => queryChain),
      countDocuments: jest.fn(() => ({ exec: jest.fn().mockResolvedValue(7) })),
    };
    const service = new MovementsService(model as never);

    const res = await service.findAll({
      page: 2,
      limit: 5,
      productId: '6a323370311c41819418a345',
    });

    expect(model.find).toHaveBeenCalledWith({ product: '6a323370311c41819418a345' });
    expect(queryChain.skip).toHaveBeenCalledWith(5);
    expect(res.data).toBe(docs);
    expect(res.meta).toEqual({ total: 7, page: 2, limit: 5, totalPages: 2 });
  });

  it('findAll() without productId queries all movements', async () => {
    const queryChain: Record<string, jest.Mock> = {
      sort: jest.fn(() => queryChain),
      skip: jest.fn(() => queryChain),
      limit: jest.fn(() => queryChain),
      exec: jest.fn().mockResolvedValue([]),
    };
    const model = {
      find: jest.fn(() => queryChain),
      countDocuments: jest.fn(() => ({ exec: jest.fn().mockResolvedValue(0) })),
    };
    const service = new MovementsService(model as never);

    const res = await service.findAll({ page: 1, limit: 10 });

    expect(model.find).toHaveBeenCalledWith({});
    expect(res.meta.totalPages).toBe(1);
  });
});
