import { inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import {
  patchState,
  signalStore,
  withMethods,
  withState,
} from '@ngrx/signals';
import { firstValueFrom } from 'rxjs';

import { extractErrorMessage } from '../http-error';
import { Product, ProductPayload } from '../models/product.model';
import { ProductsService } from '../services/products.service';

interface ProductsState {
  items: Product[];
  total: number;
  page: number; // 1-based
  limit: number;
  totalPages: number;
  search: string;
  category: string;
  loading: boolean;
  error: string | null;
}

const initialState: ProductsState = {
  items: [],
  total: 0,
  page: 1,
  limit: 5,
  totalPages: 1,
  search: '',
  category: '',
  loading: false,
  error: null,
};

export const ProductsStore = signalStore(
  { providedIn: 'root' },
  withState(initialState),
  withMethods(
    (
      store,
      service = inject(ProductsService),
      snackBar = inject(MatSnackBar),
    ) => {
      const notify = (msg: string) =>
        snackBar.open(msg, 'Cerrar', { duration: 3000 });

      const load = async () => {
        patchState(store, { loading: true, error: null });
        try {
          const res = await firstValueFrom(
            service.list({
              page: store.page(),
              limit: store.limit(),
              search: store.search() || undefined,
              category: store.category() || undefined,
            }),
          );
          patchState(store, {
            items: res.data,
            total: res.meta.total,
            totalPages: res.meta.totalPages,
            loading: false,
          });
        } catch (err) {
          patchState(store, {
            loading: false,
            error: extractErrorMessage(err),
          });
        }
      };

      return {
        load,
        setPage(page: number) {
          patchState(store, { page });
          return load();
        },
        setLimit(limit: number) {
          patchState(store, { limit, page: 1 });
          return load();
        },
        setSearch(search: string) {
          patchState(store, { search, page: 1 });
          return load();
        },
        async create(payload: ProductPayload) {
          try {
            await firstValueFrom(service.create(payload));
            notify('Producto creado correctamente.');
            await load();
          } catch (err) {
            notify(extractErrorMessage(err));
          }
        },
        async update(id: string, payload: ProductPayload) {
          try {
            await firstValueFrom(service.update(id, payload));
            notify('Producto actualizado.');
            await load();
          } catch (err) {
            notify(extractErrorMessage(err));
          }
        },
        async remove(id: string) {
          try {
            await firstValueFrom(service.remove(id));
            notify('Producto eliminado.');
            // If we deleted the last item on a page, step back.
            if (store.items().length === 1 && store.page() > 1) {
              patchState(store, { page: store.page() - 1 });
            }
            await load();
          } catch (err) {
            notify(extractErrorMessage(err));
          }
        },
      };
    },
  ),
);
