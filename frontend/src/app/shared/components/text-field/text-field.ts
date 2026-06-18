import { Component, computed, inject, input, signal } from '@angular/core';
import { ControlValueAccessor, NgControl } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';

/**
 * Input de formulario reutilizable y consistente en toda la app.
 * - Estilo de marca (caja redondeada, placeholder, foco verde) vía clase global `.ui-field`.
 * - Implementa ControlValueAccessor → funciona con `formControlName` / `[formControl]`.
 * - Soporta texto/email/password (con toggle de visibilidad), número y multilínea.
 * - Muestra mensajes de validación automáticamente desde el control enlazado.
 */
@Component({
  selector: 'app-text-field',
  imports: [MatIconModule],
  template: `
    <div
      class="ui-field"
      [class.is-invalid]="invalid()"
      [class.ui-field--multiline]="multiline()"
    >
      @if (icon()) {
        <mat-icon class="ui-field__ic">{{ icon() }}</mat-icon>
      }

      @if (multiline()) {
        <textarea
          [rows]="rows()"
          [placeholder]="label()"
          [attr.aria-label]="label()"
          [value]="value"
          [disabled]="disabled"
          (input)="onInput($event)"
          (blur)="onBlur()"
        ></textarea>
      } @else {
        <input
          [type]="inputType()"
          [placeholder]="label()"
          [attr.aria-label]="label()"
          [attr.autocomplete]="autocomplete()"
          [value]="value"
          [disabled]="disabled"
          (input)="onInput($event)"
          (blur)="onBlur()"
        />
      }

      @if (type() === 'password') {
        <button
          type="button"
          class="ui-field__btn"
          [attr.aria-label]="hide() ? 'Mostrar contraseña' : 'Ocultar contraseña'"
          (click)="hide.set(!hide())"
        >
          <mat-icon>{{ hide() ? 'visibility' : 'visibility_off' }}</mat-icon>
        </button>
      }
    </div>

    @if (invalid()) {
      <p class="ui-error">{{ errorMessage() }}</p>
    }
  `,
})
export class TextField implements ControlValueAccessor {
  private readonly ngControl = inject(NgControl, { optional: true, self: true });

  readonly label = input('');
  readonly type = input<'text' | 'email' | 'password' | 'number'>('text');
  readonly icon = input<string | undefined>(undefined);
  readonly autocomplete = input('off');
  readonly multiline = input(false);
  readonly rows = input(3);

  value = '';
  disabled = false;
  readonly hide = signal(true);
  private readonly touched = signal(false);

  private onChange: (value: string) => void = () => {};
  private onTouched: () => void = () => {};

  constructor() {
    if (this.ngControl) this.ngControl.valueAccessor = this;
  }

  readonly inputType = computed(() =>
    this.type() === 'password' && !this.hide() ? 'text' : this.type(),
  );

  invalid(): boolean {
    const c = this.ngControl?.control;
    return !!c && c.invalid && (c.touched || this.touched());
  }

  errorMessage(): string {
    const errors = this.ngControl?.control?.errors;
    if (!errors) return '';
    if (errors['required']) return 'Campo obligatorio';
    if (errors['email']) return 'Email inválido';
    if (errors['minlength'])
      return `Mínimo ${errors['minlength'].requiredLength} caracteres`;
    if (errors['min']) return `Debe ser mayor o igual a ${errors['min'].min}`;
    return 'Valor inválido';
  }

  // --- ControlValueAccessor ---
  writeValue(value: unknown): void {
    this.value = value == null ? '' : String(value);
  }
  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }
  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }

  onInput(event: Event): void {
    this.value = (event.target as HTMLInputElement | HTMLTextAreaElement).value;
    this.onChange(this.value);
  }
  onBlur(): void {
    this.touched.set(true);
    this.onTouched();
  }
}
