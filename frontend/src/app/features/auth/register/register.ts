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
  selector: 'app-register',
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
          <h2 class="auth-title">Crear cuenta</h2>
          <p class="auth-subtitle">Regístrate para empezar a gestionar</p>

          <form [formGroup]="form" (ngSubmit)="submit()">
            <app-text-field
              formControlName="name"
              label="Nombre"
              icon="person"
              autocomplete="name"
            />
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
              autocomplete="new-password"
            />

            <div class="ui-field ui-field--spaced">
              <mat-icon class="ui-field__ic">badge</mat-icon>
              <select formControlName="role" aria-label="Rol">
                <option value="user">Usuario (solo lectura)</option>
                <option value="admin">Administrador</option>
              </select>
              <mat-icon class="ui-field__ic">expand_more</mat-icon>
            </div>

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
                Registrarme
              }
            </button>
          </form>
        </mat-card-content>

        <mat-card-actions class="auth-actions">
          <span>¿Ya tienes cuenta?</span>
          <a mat-button color="primary" routerLink="/login">Inicia sesión</a>
        </mat-card-actions>
      </mat-card>
    </div>
  `,
})
export class Register {
  private readonly fb = inject(FormBuilder);
  readonly authStore = inject(AuthStore);

  readonly form = this.fb.nonNullable.group({
    name: [''],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    role: ['user', [Validators.required]],
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.authStore.register(this.form.getRawValue());
  }
}
