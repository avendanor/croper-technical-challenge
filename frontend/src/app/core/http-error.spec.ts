import { HttpErrorResponse } from '@angular/common/http';

import { extractErrorMessage } from './http-error';

describe('extractErrorMessage', () => {
  it('reports a connection error on status 0', () => {
    const err = new HttpErrorResponse({ status: 0 });
    expect(extractErrorMessage(err)).toContain('No se pudo conectar');
  });

  it('joins an array of validation messages', () => {
    const err = new HttpErrorResponse({
      status: 400,
      error: { message: ['name must be longer', 'price must be positive'] },
    });
    expect(extractErrorMessage(err)).toBe(
      'name must be longer, price must be positive',
    );
  });

  it('returns a single string message', () => {
    const err = new HttpErrorResponse({
      status: 409,
      error: { message: 'Email already registered' },
    });
    expect(extractErrorMessage(err)).toBe('Email already registered');
  });

  it('falls back to a generic message for unknown errors', () => {
    expect(extractErrorMessage(new Error('boom'))).toContain('inesperado');
  });
});
