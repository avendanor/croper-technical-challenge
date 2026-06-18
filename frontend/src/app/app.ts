import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatToolbarModule } from '@angular/material/toolbar';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

import { AuthStore } from './core/store/auth.store';

@Component({
  selector: 'app-root',
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
  ],
  template: `
    <mat-toolbar color="primary" class="topbar">
      <mat-icon>agriculture</mat-icon>
      <span class="topbar__title">Agro</span>

      @if (authStore.isAuthenticated()) {
        <nav class="topbar__nav">
          <a routerLink="/products" routerLinkActive="is-active">
            <mat-icon>inventory_2</mat-icon>
            <span class="topbar__navlabel">Inventario</span>
          </a>
          <a routerLink="/movements" routerLinkActive="is-active">
            <mat-icon>swap_vert</mat-icon>
            <span class="topbar__navlabel">Movimientos</span>
          </a>
        </nav>
      }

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
        margin: 0 var(--space-4) 0 var(--space-2);
        font-size: 1.1rem;
        font-weight: 600;
      }
      .topbar__nav {
        display: flex;
        gap: var(--space-1);
      }
      .topbar__nav a {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 6px 12px;
        border-radius: var(--radius-full);
        color: var(--color-text-muted);
        text-decoration: none;
        font-size: 0.9rem;
      }
      .topbar__nav a:hover {
        background: var(--color-primary-soft);
        color: var(--color-primary-dark);
      }
      .topbar__nav a.is-active {
        background: var(--color-primary-soft);
        color: var(--color-primary-dark);
        font-weight: 600;
      }
      .topbar__navlabel {
        display: none;
        @include respond-to(sm) {
          display: inline;
        }
      }
      .topbar__user {
        display: none;
        @include respond-to(md) {
          display: inline;
          margin-right: var(--space-2);
          font-size: 0.9rem;
        }
      }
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
