import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  Router,
  RouterStateSnapshot,
} from '@angular/router';

import { AuthStore } from '../store/auth.store';
import { authGuard } from './auth.guard';

function runGuard(authenticated: boolean) {
  const router = { createUrlTree: vi.fn().mockReturnValue('URL_TREE') };
  TestBed.configureTestingModule({
    providers: [
      { provide: AuthStore, useValue: { isAuthenticated: () => authenticated } },
      { provide: Router, useValue: router },
    ],
  });
  const result = TestBed.runInInjectionContext(() =>
    authGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
  );
  return { result, router };
}

describe('authGuard', () => {
  it('allows activation when authenticated', () => {
    expect(runGuard(true).result).toBe(true);
  });

  it('redirects to /login when not authenticated', () => {
    const { result, router } = runGuard(false);
    expect(router.createUrlTree).toHaveBeenCalledWith(['/login']);
    expect(result).toBe('URL_TREE');
  });
});
