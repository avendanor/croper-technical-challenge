import { Component, inject } from '@angular/core';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';

import { TextField } from '../../../shared/components/text-field/text-field';
import { Product, ProductPayload } from '../../../core/models/product.model';

@Component({
  selector: 'app-product-dialog',
  imports: [ReactiveFormsModule, TextField, MatDialogModule, MatButtonModule],
  template: `
    <h2 mat-dialog-title>{{ data ? 'Editar producto' : 'Nuevo producto' }}</h2>
    <mat-dialog-content>
      <form [formGroup]="form" id="product-form" (ngSubmit)="save()">
        <app-text-field formControlName="name" label="Nombre" icon="label" />
        <app-text-field
          formControlName="description"
          label="Descripción"
          icon="notes"
          [multiline]="true"
        />
        <app-text-field
          formControlName="category"
          label="Categoría"
          icon="category"
        />
        <app-text-field
          formControlName="price"
          label="Precio"
          type="number"
          icon="payments"
        />
        <app-text-field
          formControlName="stock"
          label="Stock"
          type="number"
          icon="inventory_2"
        />
      </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Cancelar</button>
      <button
        mat-flat-button
        color="primary"
        type="submit"
        form="product-form"
        [disabled]="form.invalid"
      >
        Guardar
      </button>
    </mat-dialog-actions>
  `,
})
export class ProductDialog {
  private readonly fb = inject(FormBuilder);
  readonly data = inject<Product | null>(MAT_DIALOG_DATA);
  private readonly dialogRef = inject(MatDialogRef<ProductDialog, ProductPayload>);

  readonly form = this.fb.nonNullable.group({
    name: [this.data?.name ?? '', [Validators.required, Validators.minLength(2)]],
    description: [this.data?.description ?? ''],
    category: [this.data?.category ?? ''],
    price: [this.data?.price ?? 0, [Validators.required, Validators.min(0)]],
    stock: [this.data?.stock ?? 0, [Validators.min(0)]],
  });

  save(): void {
    if (this.form.invalid) return;
    const v = this.form.getRawValue();
    this.dialogRef.close({
      name: v.name,
      description: v.description || undefined,
      category: v.category || undefined,
      price: Number(v.price),
      stock: Number(v.stock),
    });
  }
}
