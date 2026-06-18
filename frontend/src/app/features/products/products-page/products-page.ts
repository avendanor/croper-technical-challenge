import { BreakpointObserver } from '@angular/cdk/layout';
import { CommonModule } from '@angular/common';
import { Component, OnInit, computed, inject } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Router, RouterLink } from '@angular/router';
import { debounceTime, distinctUntilChanged, map } from 'rxjs';

import { Product } from '../../../core/models/product.model';
import { AuthStore } from '../../../core/store/auth.store';
import { ProductsStore } from '../../../core/store/products.store';
import { ConfirmData, ConfirmDialog } from '../confirm-dialog/confirm-dialog';
import { ProductDialog } from '../product-dialog/product-dialog';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-products-page',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatTableModule,
    MatPaginatorModule,
    MatButtonModule,
    MatIconModule,
    MatProgressBarModule,
    MatTooltipModule,
    MatDialogModule,
    RouterLink,
  ],
  template: `
    <div class="container products">
      <header class="products__head">
        <h1>Productos</h1>
        <div class="products__toolbar">
          <div class="ui-field search">
            <mat-icon class="ui-field__ic">search</mat-icon>
            <input
              type="text"
              placeholder="Buscar por nombre"
              aria-label="Buscar por nombre"
              [formControl]="searchControl"
            />
            @if (searchControl.value) {
              <button
                type="button"
                class="ui-field__btn"
                aria-label="Limpiar búsqueda"
                (click)="searchControl.setValue('')"
              >
                <mat-icon>close</mat-icon>
              </button>
            }
          </div>
          @if (authStore.isAdmin()) {
            <button mat-flat-button color="primary" (click)="openCreate()">
              <mat-icon>add</mat-icon>
              Nuevo producto
            </button>
          }
        </div>
      </header>

      @if (store.loading()) {
        <mat-progress-bar mode="indeterminate" />
      }
      @if (store.error()) {
        <p class="error-text">{{ store.error() }}</p>
      }

      @if (!store.loading() && store.items().length === 0) {
        <div class="empty">
          <mat-icon>inventory_2</mat-icon>
          <p>No hay productos para mostrar.</p>
        </div>
      } @else if (isHandset()) {
        <!-- ---------- MÓVIL: tarjetas ---------- -->
        <div class="cards">
          @for (p of store.items(); track p._id) {
            <article class="pcard" (click)="goDetail(p._id)">
              <span class="thumb"><mat-icon>{{ iconFor(p.category) }}</mat-icon></span>
              <div class="pcard__body">
                <h3 class="pcard__name">{{ p.name }}</h3>
                <span class="pcard__cat">{{ p.category || '—' }}</span>
                <div class="pcard__meta">
                  <span class="price">COP $ {{ p.price | number: '1.0-0' : 'es-CO' }}</span>
                  <span class="stock-chip" [class]="stockClass(p.stock)">{{ p.stock }} u.</span>
                </div>
              </div>
              @if (authStore.isAdmin()) {
                <div class="pcard__actions">
                  <button mat-icon-button class="act act--edit" aria-label="Editar"
                          (click)="$event.stopPropagation(); openEdit(p)">
                    <mat-icon>edit</mat-icon>
                  </button>
                  <button mat-icon-button class="act act--del" aria-label="Eliminar"
                          (click)="$event.stopPropagation(); confirmDelete(p)">
                    <mat-icon>delete</mat-icon>
                  </button>
                </div>
              }
            </article>
          }
        </div>
      } @else {
        <!-- ---------- DESKTOP: tabla full-width ---------- -->
        <div class="table-wrap">
          <table mat-table [dataSource]="store.items()">
            <ng-container matColumnDef="product">
              <th mat-header-cell *matHeaderCellDef>Producto</th>
              <td mat-cell *matCellDef="let p">
                <div class="cell-product">
                  <span class="thumb"><mat-icon>{{ iconFor(p.category) }}</mat-icon></span>
                  <div class="cell-text">
                    <a class="cell-name name-link" [routerLink]="['/products', p._id]">{{ p.name }}</a>
                    <div class="cell-desc">{{ p.description || '—' }}</div>
                  </div>
                </div>
              </td>
            </ng-container>

            <ng-container matColumnDef="category">
              <th mat-header-cell *matHeaderCellDef>Categoría</th>
              <td mat-cell *matCellDef="let p">{{ p.category || '—' }}</td>
            </ng-container>

            <ng-container matColumnDef="price">
              <th mat-header-cell *matHeaderCellDef>Precio</th>
              <td mat-cell *matCellDef="let p">
                <span class="price">COP $ {{ p.price | number: '1.0-0' : 'es-CO' }}</span>
              </td>
            </ng-container>

            <ng-container matColumnDef="stock">
              <th mat-header-cell *matHeaderCellDef>Stock</th>
              <td mat-cell *matCellDef="let p">
                <span class="stock-chip" [class]="stockClass(p.stock)">{{ p.stock }} u.</span>
              </td>
            </ng-container>

            <ng-container matColumnDef="actions">
              <th mat-header-cell *matHeaderCellDef>Acciones</th>
              <td mat-cell *matCellDef="let p">
                <button mat-icon-button class="act act--edit" matTooltip="Editar" (click)="openEdit(p)">
                  <mat-icon>edit</mat-icon>
                </button>
                <button mat-icon-button class="act act--del" matTooltip="Eliminar" (click)="confirmDelete(p)">
                  <mat-icon>delete</mat-icon>
                </button>
              </td>
            </ng-container>

            <tr mat-header-row *matHeaderRowDef="columns()"></tr>
            <tr mat-row *matRowDef="let row; columns: columns()"></tr>
          </table>
        </div>
      }

      <mat-paginator
        [length]="store.total()"
        [pageSize]="store.limit()"
        [pageIndex]="store.page() - 1"
        [pageSizeOptions]="[5, 10, 25]"
        (page)="onPage($event)"
      />
    </div>
  `,
  styles: [
    `
      @use 'styles/mixins' as *;

      .products {
        padding-block: var(--space-5) var(--space-8);
      }
      .products__head {
        display: flex;
        flex-direction: column;
        gap: var(--space-3);
        margin-bottom: var(--space-4);
        @include respond-to(md) {
          flex-direction: row;
          align-items: center;
          justify-content: space-between;
        }
      }
      .products h1 {
        margin: 0;
        font-size: 1.4rem;
      }
      .products__toolbar {
        display: flex;
        flex-direction: column;
        gap: var(--space-3);
        align-items: stretch;
        width: 100%;
        @include respond-to(md) {
          flex-direction: row;
          align-items: center;
          width: auto;
        }
      }
      .search {
        width: 100%;
        @include respond-to(md) {
          width: 300px;
        }
      }

      .price {
        color: var(--color-primary-dark);
        font-weight: 700;
        white-space: nowrap;
      }

      .thumb {
        width: 44px;
        height: 44px;
        border-radius: var(--radius-md);
        display: inline-flex;
        align-items: center;
        justify-content: center;
        background: var(--color-primary-soft);
        color: var(--color-primary);
        flex: none;
      }

      .stock-chip {
        display: inline-flex;
        align-items: center;
        padding: 2px 10px;
        border-radius: var(--radius-full);
        font-size: 0.78rem;
        font-weight: 600;
        white-space: nowrap;
      }
      .stock-chip.high {
        background: var(--color-primary-soft);
        color: var(--color-primary-darker);
      }
      .stock-chip.mid {
        background: #fff4e0;
        color: #9a6400;
      }
      .stock-chip.low {
        background: var(--color-danger-soft);
        color: var(--color-danger);
      }

      /* ---- móvil: tarjetas ---- */
      .cards {
        display: grid;
        gap: var(--space-3);
      }
      .pcard {
        display: flex;
        gap: var(--space-3);
        align-items: center;
        cursor: pointer;
        @include card(var(--space-3));
      }
      .pcard:hover {
        border-color: var(--color-primary);
      }
      .pcard__body {
        flex: 1 1 auto;
        min-width: 0;
      }
      .pcard__name {
        margin: 0;
        font-size: 1rem;
        font-weight: 600;
        @include line-clamp(2);
      }
      .pcard__cat {
        color: var(--color-text-muted);
        font-size: 0.8rem;
      }
      .pcard__meta {
        display: flex;
        align-items: center;
        gap: var(--space-2);
        margin-top: var(--space-2);
        flex-wrap: wrap;
      }
      .pcard__actions {
        display: flex;
        flex-direction: column;
      }

      /* ---- desktop: tabla ---- */
      .table-wrap {
        @include card(0);
        overflow: hidden;
      }
      table {
        width: 100%;
        background: transparent;
      }
      .cell-product {
        display: flex;
        align-items: center;
        gap: var(--space-3);
        padding-block: var(--space-2);
      }
      .cell-name {
        font-weight: 600;
      }
      .cell-desc {
        color: var(--color-text-muted);
        font-size: 0.8rem;
        @include line-clamp(1);
        max-width: 360px;
      }
      .name-link {
        font-weight: 600;
        color: var(--color-primary-dark);
        text-decoration: none;
        cursor: pointer;
      }
      .name-link:hover {
        text-decoration: underline;
      }

      /* Acciones (suaves; rojo para eliminar) */
      .act {
        color: var(--color-text-muted);
      }
      .act.act--edit:hover {
        color: var(--color-primary);
        background: var(--color-primary-soft);
      }
      .act.act--del {
        color: var(--color-danger);
      }
      .act.act--del:hover {
        background: var(--color-danger-soft);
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
export class ProductsPage implements OnInit {
  readonly store = inject(ProductsStore);
  readonly authStore = inject(AuthStore);
  private readonly dialog = inject(MatDialog);
  private readonly breakpoints = inject(BreakpointObserver);
  private readonly router = inject(Router);

  /** Búsqueda reactiva: cada tecla dispara, con debounce de 300ms. */
  readonly searchControl = new FormControl('', { nonNullable: true });

  constructor() {
    this.searchControl.valueChanges
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntilDestroyed())
      .subscribe((value) => this.store.setSearch(value.trim()));
  }

  /** true en móvil (< md): cambia tabla por tarjetas. */
  readonly isHandset = toSignal(
    this.breakpoints.observe('(max-width: 767px)').pipe(map((r) => r.matches)),
    { initialValue: false },
  );

  readonly columns = computed(() =>
    this.authStore.isAdmin()
      ? ['product', 'category', 'price', 'stock', 'actions']
      : ['product', 'category', 'price', 'stock'],
  );

  private readonly categoryIcons: Record<string, string> = {
    semillas: 'grass',
    fertilizantes: 'science',
    agroquimicos: 'sanitizer',
    'alimento-animal': 'pets',
    riego: 'water_drop',
    herramientas: 'build',
    proteccion: 'health_and_safety',
  };

  ngOnInit(): void {
    this.store.load();
  }

  goDetail(id: string): void {
    this.router.navigate(['/products', id]);
  }

  iconFor(category?: string): string {
    return this.categoryIcons[category ?? ''] ?? 'inventory_2';
  }

  stockClass(stock: number): string {
    return stock < 30 ? 'low' : stock < 100 ? 'mid' : 'high';
  }

  onPage(event: PageEvent): void {
    if (event.pageSize !== this.store.limit()) {
      this.store.setLimit(event.pageSize);
    } else {
      this.store.setPage(event.pageIndex + 1);
    }
  }

  async openCreate(): Promise<void> {
    const result = await firstValueFrom(
      this.dialog.open(ProductDialog, { data: null, width: '420px' }).afterClosed(),
    );
    if (result) await this.store.create(result);
  }

  async openEdit(product: Product): Promise<void> {
    const result = await firstValueFrom(
      this.dialog
        .open(ProductDialog, { data: product, width: '420px' })
        .afterClosed(),
    );
    if (result) await this.store.update(product._id, result);
  }

  async confirmDelete(product: Product): Promise<void> {
    const data: ConfirmData = {
      title: 'Eliminar producto',
      message: `¿Eliminar "${product.name}"? Esta acción no se puede deshacer.`,
    };
    const confirmed = await firstValueFrom(
      this.dialog.open(ConfirmDialog, { data, width: '360px' }).afterClosed(),
    );
    if (confirmed) await this.store.remove(product._id);
  }
}
