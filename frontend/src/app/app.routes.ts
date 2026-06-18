import { Routes } from '@angular/router';

import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'products' },
  {
    path: 'login',
    loadComponent: () =>
      import('./features/auth/login/login').then((m) => m.Login),
  },
  {
    path: 'register',
    loadComponent: () =>
      import('./features/auth/register/register').then((m) => m.Register),
  },
  {
    path: 'products',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/products/products-page/products-page').then(
        (m) => m.ProductsPage,
      ),
  },
  {
    path: 'products/:id',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/products/product-detail/product-detail').then(
        (m) => m.ProductDetail,
      ),
  },
  {
    path: 'movements',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/movements/movements-page/movements-page').then(
        (m) => m.MovementsPage,
      ),
  },
  { path: '**', redirectTo: 'products' },
];
