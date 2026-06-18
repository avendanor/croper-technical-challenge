import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';

import { extractErrorMessage } from '../../../core/http-error';
import { Movement, movementLabel } from '../../../core/models/movement.model';
import { Product } from '../../../core/models/product.model';
import { MovementsService } from '../../../core/services/movements.service';
import { ProductsService } from '../../../core/services/products.service';
import { AuthStore } from '../../../core/store/auth.store';
import { ConfirmData, ConfirmDialog } from '../confirm-dialog/confirm-dialog';
import { ProductDialog } from '../product-dialog/product-dialog';

const CATEGORY_ICONS: Record<string, string> = {
  semillas: 'grass',
  fertilizantes: 'science',
  agroquimicos: 'sanitizer',
  'alimento-animal': 'pets',
  riego: 'water_drop',
  herramientas: 'build',
  proteccion: 'health_and_safety',
};

@Component({
  selector: 'app-product-detail',
  imports: [
    CommonModule,
    RouterLink,
    MatButtonModule,
    MatIconModule,
    MatProgressBarModule,
    MatDialogModule,
    MatSnackBarModule,
  ],
  template: `
    <div class="container detail">
      <a class="back" routerLink="/products">
        <mat-icon>arrow_back</mat-icon> Volver al inventario
      </a>

      @if (loading()) {
        <mat-progress-bar mode="indeterminate" />
      }
      @if (error()) {
        <p class="error-text">{{ error() }}</p>
      }

      @if (product(); as p) {
        <section class="head">
          <span class="thumb"><mat-icon>{{ iconFor(p.category) }}</mat-icon></span>
          <div class="head__info">
            <h1>{{ p.name }}</h1>
            <span class="cat">{{ p.category || 'sin categoría' }}</span>
            <p class="desc">{{ p.description || 'Sin descripción.' }}</p>
            <div class="meta">
              <span class="price">COP $ {{ p.price | number: '1.0-0' : 'es-CO' }}</span>
              <span class="stock-chip" [class]="stockClass(p.stock)">
                {{ p.stock }} u. en stock
              </span>
            </div>
            <div class="dates">
              Creado {{ p.createdAt | date: 'medium' }} · Actualizado
              {{ p.updatedAt | date: 'medium' }}
            </div>
          </div>
          @if (authStore.isAdmin()) {
            <div class="actions">
              <button mat-stroked-button class="btn-edit" (click)="edit(p)">
                <mat-icon>edit</mat-icon> Editar
              </button>
              <button mat-stroked-button class="btn-del" (click)="confirmDelete(p)">
                <mat-icon>delete</mat-icon> Eliminar
              </button>
            </div>
          }
        </section>

        <h2 class="htitle">Historial de movimientos</h2>
        @if (movements().length === 0) {
          <div class="empty">Sin movimientos para este producto.</div>
        } @else {
          <div class="moves">
            @for (m of movements(); track m._id) {
              <div class="move">
                <span class="move__badge" [class]="'t-' + m.type">
                  <mat-icon>{{ moveIcon(m) }}</mat-icon>
                </span>
                <div class="move__body">
                  <div class="move__text">
                    <strong>{{ m.userEmail }}</strong> {{ label(m) }}
                  </div>
                  <div class="move__sub">
                    {{ m.createdAt | date: 'medium' }} · stock {{ m.previousStock }}
                    &rarr; {{ m.newStock }}
                  </div>
                </div>
              </div>
            }
          </div>
        }
      }
    </div>
  `,
  styles: [
    `
      @use 'styles/mixins' as *;

      .detail {
        padding-block: var(--space-5) var(--space-8);
      }
      .back {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        color: var(--color-primary-dark);
        text-decoration: none;
        font-size: 0.9rem;
        margin-bottom: var(--space-4);
      }
      .back:hover {
        text-decoration: underline;
      }

      .head {
        display: flex;
        flex-direction: column;
        gap: var(--space-3);
        @include card(var(--space-4));
        @include respond-to(md) {
          flex-direction: row;
          align-items: flex-start;
        }
      }
      .head__info {
        flex: 1 1 auto;
        min-width: 0;
      }
      .head h1 {
        margin: 0;
        font-size: 1.4rem;
      }
      .cat {
        color: var(--color-text-muted);
        font-size: 0.85rem;
      }
      .desc {
        margin: var(--space-3) 0;
        color: var(--color-text);
      }
      .meta {
        display: flex;
        align-items: center;
        gap: var(--space-3);
        flex-wrap: wrap;
      }
      .dates {
        margin-top: var(--space-3);
        color: var(--color-text-muted);
        font-size: 0.8rem;
      }
      .actions {
        display: flex;
        gap: var(--space-2);
        flex-wrap: wrap;
      }

      .price {
        color: var(--color-primary-dark);
        font-weight: 700;
        font-size: 1.1rem;
      }
      .thumb {
        width: 64px;
        height: 64px;
        border-radius: var(--radius-md);
        display: inline-flex;
        align-items: center;
        justify-content: center;
        background: var(--color-primary-soft);
        color: var(--color-primary);
        flex: none;
      }
      .thumb mat-icon {
        font-size: 32px;
        width: 32px;
        height: 32px;
      }
      .stock-chip {
        display: inline-flex;
        align-items: center;
        padding: 2px 10px;
        border-radius: var(--radius-full);
        font-size: 0.78rem;
        font-weight: 600;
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
      .btn-del {
        color: var(--color-danger) !important;
        border-color: var(--color-danger) !important;
      }

      .htitle {
        margin: var(--space-6) 0 var(--space-3);
        font-size: 1.15rem;
      }
      .empty {
        @include card;
        text-align: center;
        color: var(--color-text-muted);
      }
      .moves {
        @include card(0);
        overflow: hidden;
      }
      .move {
        display: flex;
        gap: var(--space-3);
        align-items: center;
        padding: var(--space-3) var(--space-4);
        border-bottom: 1px solid var(--color-border);
      }
      .move:last-child {
        border-bottom: 0;
      }
      .move__badge {
        width: 34px;
        height: 34px;
        border-radius: 50%;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex: none;
        background: var(--color-primary-soft);
        color: var(--color-primary-darker);
      }
      .move__badge mat-icon {
        font-size: 20px;
        width: 20px;
        height: 20px;
      }
      .move__badge.t-eliminacion {
        background: var(--color-danger-soft);
        color: var(--color-danger);
      }
      .move__badge.t-ajuste {
        background: #fff4e0;
        color: #9a6400;
      }
      .move__sub {
        color: var(--color-text-muted);
        font-size: 0.8rem;
      }
    `,
  ],
})
export class ProductDetail implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly productsService = inject(ProductsService);
  private readonly movementsService = inject(MovementsService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);
  readonly authStore = inject(AuthStore);

  readonly product = signal<Product | null>(null);
  readonly movements = signal<Movement[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  private readonly id = this.route.snapshot.paramMap.get('id') ?? '';

  ngOnInit(): void {
    this.load();
  }

  async load(): Promise<void> {
    this.loading.set(true);
    this.error.set(null);
    try {
      const [product, history] = await Promise.all([
        firstValueFrom(this.productsService.get(this.id)),
        firstValueFrom(
          this.movementsService.list({ page: 1, limit: 50, productId: this.id }),
        ),
      ]);
      this.product.set(product);
      this.movements.set(history.data);
    } catch (err) {
      this.error.set(extractErrorMessage(err));
    } finally {
      this.loading.set(false);
    }
  }

  iconFor(category?: string): string {
    return CATEGORY_ICONS[category ?? ''] ?? 'inventory_2';
  }
  stockClass(stock: number): string {
    return stock < 30 ? 'low' : stock < 100 ? 'mid' : 'high';
  }
  label(m: Movement): string {
    return movementLabel(m);
  }
  moveIcon(m: Movement): string {
    if (m.type === 'creacion') return 'add_box';
    if (m.type === 'eliminacion') return 'delete';
    return m.quantity >= 0 ? 'trending_up' : 'trending_down';
  }

  async edit(p: Product): Promise<void> {
    const result = await firstValueFrom(
      this.dialog.open(ProductDialog, { data: p, width: '420px' }).afterClosed(),
    );
    if (!result) return;
    try {
      await firstValueFrom(this.productsService.update(p._id, result));
      this.snackBar.open('Producto actualizado.', 'Cerrar', { duration: 3000 });
      this.load();
    } catch (err) {
      this.snackBar.open(extractErrorMessage(err), 'Cerrar', { duration: 3000 });
    }
  }

  async confirmDelete(p: Product): Promise<void> {
    const data: ConfirmData = {
      title: 'Eliminar producto',
      message: `¿Eliminar "${p.name}"? Esta acción no se puede deshacer.`,
    };
    const confirmed = await firstValueFrom(
      this.dialog.open(ConfirmDialog, { data, width: '360px' }).afterClosed(),
    );
    if (!confirmed) return;
    try {
      await firstValueFrom(this.productsService.remove(p._id));
      this.snackBar.open('Producto eliminado.', 'Cerrar', { duration: 3000 });
      this.router.navigate(['/products']);
    } catch (err) {
      this.snackBar.open(extractErrorMessage(err), 'Cerrar', { duration: 3000 });
    }
  }
}
