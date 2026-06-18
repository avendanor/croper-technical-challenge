import { TestBed } from '@angular/core/testing';
import { MatSnackBar } from '@angular/material/snack-bar';
import { of } from 'rxjs';

import { MovementsService } from '../services/movements.service';
import { MovementsStore } from './movements.store';

const page = (data: unknown[], total: number) => ({
  data,
  meta: { total, page: 1, limit: 10, totalPages: Math.max(1, Math.ceil(total / 10)) },
});

describe('MovementsStore', () => {
  const service = { list: vi.fn() };
  const snackBar = { open: vi.fn() };
  let store: ReturnType<typeof createStore>;

  function createStore() {
    TestBed.configureTestingModule({
      providers: [
        MovementsStore,
        { provide: MovementsService, useValue: service },
        { provide: MatSnackBar, useValue: snackBar },
      ],
    });
    return TestBed.inject(MovementsStore);
  }

  beforeEach(() => {
    service.list.mockReset();
    snackBar.open.mockReset();
    store = createStore();
  });

  it('load() populates items and meta', async () => {
    service.list.mockReturnValue(of(page([{ _id: '1' }], 1)));

    await store.load();

    expect(store.items()).toHaveLength(1);
    expect(store.total()).toBe(1);
    expect(store.loading()).toBe(false);
  });

  it('setPage() updates the page and reloads', async () => {
    service.list.mockReturnValue(of(page([], 0)));

    await store.setPage(2);

    expect(store.page()).toBe(2);
    expect(service.list).toHaveBeenCalledWith(
      expect.objectContaining({ page: 2, limit: 10 }),
    );
  });
});
