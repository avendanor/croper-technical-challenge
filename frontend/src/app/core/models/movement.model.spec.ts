import { Movement, movementLabel } from './movement.model';

const base: Movement = {
  _id: '1',
  product: 'p1',
  productName: 'Fertilizante',
  userEmail: 'admin@agro.com',
  type: 'ajuste',
  quantity: 0,
  previousStock: 0,
  newStock: 0,
  createdAt: '2026-06-18T00:00:00.000Z',
};

describe('movementLabel', () => {
  it('describes a creation', () => {
    expect(movementLabel({ ...base, type: 'creacion', quantity: 10 })).toBe(
      'creó con 10 unidades',
    );
  });

  it('describes a stock increase', () => {
    expect(movementLabel({ ...base, type: 'ajuste', quantity: 25 })).toBe(
      'aumentó 25 unidades',
    );
  });

  it('describes a stock decrease (uses absolute value)', () => {
    expect(movementLabel({ ...base, type: 'ajuste', quantity: -15 })).toBe(
      'disminuyó 15 unidades',
    );
  });

  it('describes a deletion', () => {
    expect(movementLabel({ ...base, type: 'eliminacion', quantity: -30 })).toContain(
      'eliminó',
    );
  });
});
