import { Component, inject } from '@angular/core';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { RouterLink } from '@angular/router';

import { TextField } from '../../../shared/components/text-field/text-field';
import { AuthStore } from '../../../core/store/auth.store';

@Component({
  selector: 'app-login',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    TextField,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
  ],
  template: `
    <div class="auth-wrapper">
      <div class="auth-brand">
        <div class="brand-badge"><mat-icon>agriculture</mat-icon></div>
        <h1>Agro Productos</h1>
        <p>Gestión de inventario agropecuario</p>
      </div>

      <mat-card class="auth-card" appearance="outlined">
        <mat-card-content>
          <h2 class="auth-title">Iniciar sesión</h2>
          <p class="auth-subtitle">Ingresa para gestionar tu catálogo</p>

          <form [formGroup]="form" (ngSubmit)="submit()">
            <app-text-field
              formControlName="email"
              label="Email"
              type="email"
              icon="mail"
              autocomplete="email"
            />
            <app-text-field
              formControlName="password"
              label="Contraseña"
              type="password"
              icon="lock"
              autocomplete="current-password"
            />

            @if (authStore.error()) {
              <p class="error-text">{{ authStore.error() }}</p>
            }

            <button
              mat-flat-button
              color="primary"
              class="full-width submit-btn"
              type="submit"
              [disabled]="authStore.loading()"
            >
              @if (authStore.loading()) {
                <mat-spinner diameter="22" />
              } @else {
                Entrar
              }
            </button>
          </form>

          <button
            mat-button
            type="button"
            class="full-width demo-btn"
            (click)="fillDemo()"
          >
            <mat-icon>bolt</mat-icon>
            Usar credenciales demo (admin)
          </button>
        </mat-card-content>

        <mat-card-actions class="auth-actions">
          <span>¿No tienes cuenta?</span>
          <a mat-button color="primary" routerLink="/register">Regístrate</a>
        </mat-card-actions>
      </mat-card>
    </div>
  `,
})
export class Login {
  private readonly fb = inject(FormBuilder);
  readonly authStore = inject(AuthStore);

  readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.authStore.login(this.form.getRawValue());
  }

  fillDemo(): void {
    this.form.setValue({ email: 'admin@agro.com', password: 'secret123' });
  }
}
