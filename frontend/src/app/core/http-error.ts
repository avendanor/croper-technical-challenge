import { HttpErrorResponse } from '@angular/common/http';

/** Extracts a user-friendly message from a NestJS error response. */
export function extractErrorMessage(err: unknown): string {
  if (err instanceof HttpErrorResponse) {
    if (err.status === 0) return 'No se pudo conectar con el servidor.';
    const apiMessage = err.error?.message;
    if (Array.isArray(apiMessage)) return apiMessage.join(', ');
    if (typeof apiMessage === 'string') return apiMessage;
  }
  return 'Ocurrió un error inesperado.';
}
