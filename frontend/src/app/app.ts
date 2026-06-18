import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatToolbarModule } from '@angular/material/toolbar';
import { RouterOutlet } from '@angular/router';

import { AuthStore } from './core/store/auth.store';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, MatToolbarModule, MatButtonModule, MatIconModule],
  template: `
    <mat-toolbar color="primary" class="topbar">
      <mat-icon>agriculture</mat-icon>
      <span class="topbar__title">Agro · Productos</span>
      <span class="spacer"></span>
      @if (authStore.isAuthenticated()) {
        <span class="topbar__user">{{ authStore.user()?.email }}</span>
        <button mat-button (click)="authStore.logout()">
          <mat-icon>logout</mat-icon>
          <span class="topbar__logout">Salir</span>
        </button>
      }
    </mat-toolbar>
    <router-outlet />
  `,
  styles: [
    `
      @use 'styles/mixins' as *;

      .topbar__title {
        margin-left: var(--space-2);
        font-size: 1rem;
        font-weight: 600;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      /* Email solo a partir de tablet */
      .topbar__user {
        display: none;
        @include respond-to(sm) {
          display: inline;
          margin-right: var(--space-2);
          font-size: 0.9rem;
        }
      }
      /* En móvil, el botón salir queda como ícono */
      .topbar__logout {
        display: none;
        margin-left: var(--space-1);
        @include respond-to(sm) {
          display: inline;
        }
      }
    `,
  ],
})
export class App {
  readonly authStore = inject(AuthStore);
}
