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
import { Movement } from '../models/movement.model';
import { MovementsService } from '../services/movements.service';

interface MovementsState {
  items: Movement[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  loading: boolean;
  error: string | null;
}

const initialState: MovementsState = {
  items: [],
  total: 0,
  page: 1,
  limit: 10,
  totalPages: 1,
  loading: false,
  error: null,
};

export const MovementsStore = signalStore(
  { providedIn: 'root' },
  withState(initialState),
  withMethods(
    (
      store,
      service = inject(MovementsService),
      snackBar = inject(MatSnackBar),
    ) => {
      const load = async () => {
        patchState(store, { loading: true, error: null });
        try {
          const res = await firstValueFrom(
            service.list({ page: store.page(), limit: store.limit() }),
          );
          patchState(store, {
            items: res.data,
            total: res.meta.total,
            totalPages: res.meta.totalPages,
            loading: false,
          });
        } catch (err) {
          const error = extractErrorMessage(err);
          patchState(store, { loading: false, error });
          snackBar.open(error, 'Cerrar', { duration: 3000 });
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
      };
    },
  ),
);
