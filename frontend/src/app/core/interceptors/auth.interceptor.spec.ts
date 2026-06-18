import {
  HttpClient,
  provideHttpClient,
  withInterceptors,
} from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';

import { TOKEN_KEY } from '../constants';
import { AuthStore } from '../store/auth.store';
import { authInterceptor } from './auth.interceptor';

describe('authInterceptor', () => {
  let http: HttpClient;
  let httpMock: HttpTestingController;
  const authStore = { clearSession: vi.fn() };
  const router = { navigate: vi.fn() };
  const snackBar = { open: vi.fn() };

  beforeEach(() => {
    localStorage.clear();
    authStore.clearSession.mockReset();
    router.navigate.mockReset();
    snackBar.open.mockReset();

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
        { provide: AuthStore, useValue: authStore },
        { provide: Router, useValue: router },
        { provide: MatSnackBar, useValue: snackBar },
      ],
    });
    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('adds the Bearer token when present', () => {
    localStorage.setItem(TOKEN_KEY, 'abc123');
    http.get('/api/x').subscribe();

    const req = httpMock.expectOne('/api/x');
    expect(req.request.headers.get('Authorization')).toBe('Bearer abc123');
    req.flush({});
  });

  it('does not add a header when there is no token', () => {
    http.get('/api/x').subscribe();
    const req = httpMock.expectOne('/api/x');
    expect(req.request.headers.has('Authorization')).toBe(false);
    req.flush({});
  });

  it('clears session and redirects on 401', () => {
    http.get('/api/x').subscribe({ error: () => undefined });
    const req = httpMock.expectOne('/api/x');
    req.flush({}, { status: 401, statusText: 'Unauthorized' });

    expect(authStore.clearSession).toHaveBeenCalled();
    expect(router.navigate).toHaveBeenCalledWith(['/login']);
    expect(snackBar.open).toHaveBeenCalled();
  });

  it('shows a friendly message on 403', () => {
    http.get('/api/x').subscribe({ error: () => undefined });
    const req = httpMock.expectOne('/api/x');
    req.flush({}, { status: 403, statusText: 'Forbidden' });

    expect(snackBar.open).toHaveBeenCalledWith(
      'No tienes permisos para realizar esta acción.',
      'Cerrar',
      expect.anything(),
    );
  });
});
