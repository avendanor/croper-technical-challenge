import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';

import { AuthService } from '../services/auth.service';
import { AuthStore } from './auth.store';

describe('AuthStore', () => {
  const auth = { login: vi.fn(), register: vi.fn() };
  const router = { navigate: vi.fn() };
  let store: ReturnType<typeof createStore>;

  function createStore() {
    TestBed.configureTestingModule({
      providers: [
        AuthStore,
        { provide: AuthService, useValue: auth },
        { provide: Router, useValue: router },
      ],
    });
    return TestBed.inject(AuthStore);
  }

  beforeEach(() => {
    localStorage.clear();
    auth.login.mockReset();
    auth.register.mockReset();
    router.navigate.mockReset();
    store = createStore();
  });

  it('logs in: persists token + user and navigates', async () => {
    auth.login.mockReturnValue(
      of({
        accessToken: 'tok',
        user: { id: '1', email: 'a@b.com', name: 'A', role: 'admin' },
      }),
    );

    await store.login({ email: 'a@b.com', password: 'secret123' });

    expect(store.token()).toBe('tok');
    expect(store.isAuthenticated()).toBe(true);
    expect(store.isAdmin()).toBe(true);
    expect(localStorage.getItem('agro_token')).toBe('tok');
    expect(router.navigate).toHaveBeenCalledWith(['/products']);
  });

  it('login failure sets a friendly error and stays logged out', async () => {
    auth.login.mockReturnValue(
      throwError(
        () =>
          new HttpErrorResponse({
            status: 401,
            error: { message: 'Invalid credentials' },
          }),
      ),
    );

    await store.login({ email: 'a@b.com', password: 'x' });

    expect(store.error()).toBe('Invalid credentials');
    expect(store.isAuthenticated()).toBe(false);
    expect(store.loading()).toBe(false);
  });

  it('logout clears the session and goes to /login', () => {
    store.logout();
    expect(store.token()).toBeNull();
    expect(localStorage.getItem('agro_token')).toBeNull();
    expect(router.navigate).toHaveBeenCalledWith(['/login']);
  });
});
