import {
  HttpErrorResponse,
  HttpInterceptorFn,
} from '@angular/common/http';
import { inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

import { TOKEN_KEY } from '../constants';
import { AuthStore } from '../store/auth.store';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const snackBar = inject(MatSnackBar);
  const router = inject(Router);
  const authStore = inject(AuthStore);

  const token = localStorage.getItem(TOKEN_KEY);
  const authReq = token
    ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : req;

  return next(authReq).pipe(
    catchError((err: HttpErrorResponse) => {
      let message = 'Ocurrió un error inesperado.';

      if (err.status === 0) {
        message = 'No se pudo conectar con el servidor.';
      } else if (err.status === 401) {
        message = 'Tu sesión expiró. Inicia sesión nuevamente.';
        authStore.clearSession();
        router.navigate(['/login']);
      } else if (err.status === 403) {
        message = 'No tienes permisos para realizar esta acción.';
      } else if (err.error?.message) {
        message = Array.isArray(err.error.message)
          ? err.error.message.join(', ')
          : err.error.message;
      }

      snackBar.open(message, 'Cerrar', { duration: 4000 });
      return throwError(() => err);
    }),
  );
};
