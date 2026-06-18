import { computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import {
  patchState,
  signalStore,
  withComputed,
  withMethods,
  withState,
} from '@ngrx/signals';
import { firstValueFrom } from 'rxjs';

import { TOKEN_KEY, USER_KEY } from '../constants';
import { extractErrorMessage } from '../http-error';
import { AuthUser, LoginPayload, RegisterPayload } from '../models/auth.model';
import { AuthService } from '../services/auth.service';

interface AuthState {
  user: AuthUser | null;
  token: string | null;
  loading: boolean;
  error: string | null;
}

function readUser(): AuthUser | null {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY) ?? 'null');
  } catch {
    return null;
  }
}

const initialState: AuthState = {
  token: localStorage.getItem(TOKEN_KEY),
  user: readUser(),
  loading: false,
  error: null,
};

export const AuthStore = signalStore(
  { providedIn: 'root' },
  withState(initialState),
  withComputed(({ token, user }) => ({
    isAuthenticated: computed(() => !!token()),
    isAdmin: computed(() => user()?.role === 'admin'),
  })),
  withMethods(
    (
      store,
      auth = inject(AuthService),
      router = inject(Router),
    ) => {
      const persist = (token: string, user: AuthUser) => {
        localStorage.setItem(TOKEN_KEY, token);
        localStorage.setItem(USER_KEY, JSON.stringify(user));
        patchState(store, { token, user, loading: false, error: null });
        router.navigate(['/products']);
      };

      return {
        async login(payload: LoginPayload) {
          patchState(store, { loading: true, error: null });
          try {
            const res = await firstValueFrom(auth.login(payload));
            persist(res.accessToken, res.user);
          } catch (err) {
            patchState(store, {
              loading: false,
              error: extractErrorMessage(err),
            });
          }
        },
        async register(payload: RegisterPayload) {
          patchState(store, { loading: true, error: null });
          try {
            const res = await firstValueFrom(auth.register(payload));
            persist(res.accessToken, res.user);
          } catch (err) {
            patchState(store, {
              loading: false,
              error: extractErrorMessage(err),
            });
          }
        },
        /** Clears session without navigating (used by the 401 interceptor). */
        clearSession() {
          localStorage.removeItem(TOKEN_KEY);
          localStorage.removeItem(USER_KEY);
          patchState(store, { token: null, user: null });
        },
        logout() {
          localStorage.removeItem(TOKEN_KEY);
          localStorage.removeItem(USER_KEY);
          patchState(store, { token: null, user: null });
          router.navigate(['/login']);
        },
      };
    },
  ),
);
