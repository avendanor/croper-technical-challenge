import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

import { TextField } from './text-field';

@Component({
  imports: [ReactiveFormsModule, TextField],
  template: `<app-text-field [formControl]="ctrl" label="Contraseña" type="password" />`,
})
class HostComponent {
  ctrl = new FormControl('');
}

describe('TextField (ControlValueAccessor)', () => {
  let fixture: ComponentFixture<HostComponent>;
  let host: HostComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [HostComponent] }).compileComponents();
    fixture = TestBed.createComponent(HostComponent);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });

  const input = () =>
    fixture.nativeElement.querySelector('input') as HTMLInputElement;

  it('reflects the control value (writeValue)', () => {
    host.ctrl.setValue('secret');
    fixture.detectChanges();
    expect(input().value).toBe('secret');
  });

  it('updates the control when the user types (onChange)', () => {
    const el = input();
    el.value = 'typed';
    el.dispatchEvent(new Event('input'));
    expect(host.ctrl.value).toBe('typed');
  });

  it('toggles password visibility', () => {
    expect(input().type).toBe('password');
    (fixture.nativeElement.querySelector('.ui-field__btn') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(input().type).toBe('text');
  });
});
