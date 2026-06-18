import { TestBed } from '@angular/core/testing';
import { MatSnackBar } from '@angular/material/snack-bar';
import { of } from 'rxjs';

import { ProductsService } from '../services/products.service';
import { ProductsStore } from './products.store';

const page = (data: unknown[], total: number) => ({
  data,
  meta: { total, page: 1, limit: 5, totalPages: Math.max(1, Math.ceil(total / 5)) },
});

describe('ProductsStore', () => {
  const service = { list: vi.fn(), create: vi.fn(), update: vi.fn(), remove: vi.fn() };
  const snackBar = { open: vi.fn() };
  let store: ReturnType<typeof createStore>;

  function createStore() {
    TestBed.configureTestingModule({
      providers: [
        ProductsStore,
        { provide: ProductsService, useValue: service },
        { provide: MatSnackBar, useValue: snackBar },
      ],
    });
    return TestBed.inject(ProductsStore);
  }

  beforeEach(() => {
    Object.values(service).forEach((m) => m.mockReset());
    snackBar.open.mockReset();
    store = createStore();
  });

  it('load() populates items and meta', async () => {
    service.list.mockReturnValue(of(page([{ _id: '1', name: 'Maíz' }], 1)));

    await store.load();

    expect(store.items()).toHaveLength(1);
    expect(store.total()).toBe(1);
    expect(store.loading()).toBe(false);
  });

  it('setPage() updates the page and reloads', async () => {
    service.list.mockReturnValue(of(page([], 0)));
    await store.setPage(3);
    expect(store.page()).toBe(3);
    expect(service.list).toHaveBeenCalledWith(
      expect.objectContaining({ page: 3, limit: 5 }),
    );
  });

  it('create() calls the service, notifies and reloads', async () => {
    service.create.mockReturnValue(of({}));
    service.list.mockReturnValue(of(page([], 0)));

    await store.create({ name: 'X', price: 1 });

    expect(service.create).toHaveBeenCalledWith({ name: 'X', price: 1 });
    expect(snackBar.open).toHaveBeenCalled();
    expect(service.list).toHaveBeenCalled();
  });

  it('setSearch() resets to page 1 and reloads with the term', async () => {
    service.list.mockReturnValue(of(page([], 0)));
    await store.setPage(2);
    await store.setSearch('urea');
    expect(store.page()).toBe(1);
    expect(service.list).toHaveBeenLastCalledWith(
      expect.objectContaining({ search: 'urea', page: 1 }),
    );
  });
});
