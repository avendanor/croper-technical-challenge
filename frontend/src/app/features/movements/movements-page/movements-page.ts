import { BreakpointObserver } from '@angular/cdk/layout';
import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTableModule } from '@angular/material/table';
import { RouterLink } from '@angular/router';
import { map } from 'rxjs';

import { Movement, movementLabel } from '../../../core/models/movement.model';
import { MovementsStore } from '../../../core/store/movements.store';

@Component({
  selector: 'app-movements-page',
  imports: [
    CommonModule,
    RouterLink,
    MatTableModule,
    MatPaginatorModule,
    MatIconModule,
    MatProgressBarModule,
  ],
  template: `
    <div class="container movements">
      <h1>Movimientos de stock</h1>
      <p class="lead">Cada cambio de stock queda registrado: quién, qué y cuánto.</p>

      @if (store.loading()) {
        <mat-progress-bar mode="indeterminate" />
      }
      @if (store.error()) {
        <p class="error-text">{{ store.error() }}</p>
      }

      @if (!store.loading() && store.items().length === 0) {
        <div class="empty">
          <mat-icon>swap_vert</mat-icon>
          <p>Aún no hay movimientos registrados.</p>
        </div>
      } @else if (isHandset()) {
        <div class="cards">
          @for (m of store.items(); track m._id) {
            <article class="mcard">
              <span class="badge" [class]="'t-' + m.type">
                <mat-icon>{{ moveIcon(m) }}</mat-icon>
              </span>
              <div class="mcard__body">
                <div class="mcard__text">
                  <strong>{{ m.userEmail }}</strong> {{ label(m) }} de
                  {{ productLink(m) }}
                </div>
                <div class="mcard__sub">
                  {{ m.createdAt | date: 'short' }} · stock {{ m.previousStock }}
                  &rarr; {{ m.newStock }}
                </div>
              </div>
            </article>
          }
        </div>
      } @else {
        <div class="table-wrap">
          <table mat-table [dataSource]="store.items()">
            <ng-container matColumnDef="date">
              <th mat-header-cell *matHeaderCellDef>Fecha</th>
              <td mat-cell *matCellDef="let m">{{ m.createdAt | date: 'short' }}</td>
            </ng-container>
            <ng-container matColumnDef="user">
              <th mat-header-cell *matHeaderCellDef>Usuario</th>
              <td mat-cell *matCellDef="let m">{{ m.userEmail }}</td>
            </ng-container>
            <ng-container matColumnDef="product">
              <th mat-header-cell *matHeaderCellDef>Producto</th>
              <td mat-cell *matCellDef="let m">
                @if (m.type !== 'eliminacion') {
                  <a [routerLink]="['/products', m.product]">{{ m.productName }}</a>
                } @else {
                  {{ m.productName }}
                }
              </td>
            </ng-container>
            <ng-container matColumnDef="change">
              <th mat-header-cell *matHeaderCellDef>Movimiento</th>
              <td mat-cell *matCellDef="let m">
                <span class="badge badge--inline" [class]="'t-' + m.type">
                  <mat-icon>{{ moveIcon(m) }}</mat-icon>
                </span>
                {{ label(m) }}
              </td>
            </ng-container>
            <ng-container matColumnDef="result">
              <th mat-header-cell *matHeaderCellDef>Stock</th>
              <td mat-cell *matCellDef="let m">
                {{ m.previousStock }} &rarr; <strong>{{ m.newStock }}</strong>
              </td>
            </ng-container>

            <tr mat-header-row *matHeaderRowDef="columns"></tr>
            <tr mat-row *matRowDef="let row; columns: columns"></tr>
          </table>
        </div>
      }

      <mat-paginator
        [length]="store.total()"
        [pageSize]="store.limit()"
        [pageIndex]="store.page() - 1"
        [pageSizeOptions]="[10, 25, 50]"
        (page)="onPage($event)"
      />
    </div>
  `,
  styles: [
    `
      @use 'styles/mixins' as *;

      .movements {
        padding-block: var(--space-5) var(--space-8);
      }
      .movements h1 {
        margin: 0;
        font-size: 1.4rem;
      }
      .lead {
        color: var(--color-text-muted);
        margin: var(--space-1) 0 var(--space-4);
      }
      a {
        color: var(--color-primary-dark);
      }

      .badge {
        width: 30px;
        height: 30px;
        border-radius: 50%;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex: none;
        background: var(--color-primary-soft);
        color: var(--color-primary-darker);
      }
      .badge mat-icon {
        font-size: 18px;
        width: 18px;
        height: 18px;
      }
      .badge--inline {
        vertical-align: middle;
        margin-right: 6px;
      }
      .badge.t-eliminacion {
        background: var(--color-danger-soft);
        color: var(--color-danger);
      }
      .badge.t-ajuste {
        background: #fff4e0;
        color: #9a6400;
      }

      .table-wrap {
        @include card(0);
        overflow: hidden;
      }
      table {
        width: 100%;
        background: transparent;
      }

      .cards {
        display: grid;
        gap: var(--space-3);
      }
      .mcard {
        display: flex;
        gap: var(--space-3);
        align-items: center;
        @include card(var(--space-3));
      }
      .mcard__sub {
        color: var(--color-text-muted);
        font-size: 0.8rem;
        margin-top: 2px;
      }

      .empty {
        @include card;
        text-align: center;
        color: var(--color-text-muted);
        padding: var(--space-8) var(--space-4);
      }
      .empty mat-icon {
        font-size: 48px;
        width: 48px;
        height: 48px;
        opacity: 0.5;
      }

      mat-paginator {
        background: transparent;
        margin-top: var(--space-3);
      }
    `,
  ],
})
export class MovementsPage implements OnInit {
  readonly store = inject(MovementsStore);
  private readonly breakpoints = inject(BreakpointObserver);

  readonly columns = ['date', 'user', 'product', 'change', 'result'];

  readonly isHandset = toSignal(
    this.breakpoints.observe('(max-width: 767px)').pipe(map((r) => r.matches)),
    { initialValue: false },
  );

  ngOnInit(): void {
    this.store.load();
  }

  label(m: Movement): string {
    return movementLabel(m);
  }
  productLink(m: Movement): string {
    return m.productName;
  }
  moveIcon(m: Movement): string {
    if (m.type === 'creacion') return 'add_box';
    if (m.type === 'eliminacion') return 'delete';
    return m.quantity >= 0 ? 'trending_up' : 'trending_down';
  }

  onPage(event: PageEvent): void {
    if (event.pageSize !== this.store.limit()) {
      this.store.setLimit(event.pageSize);
    } else {
      this.store.setPage(event.pageIndex + 1);
    }
  }
}
