import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideRouter } from '@angular/router';

import { AuthStore } from '../../../core/store/auth.store';
import { Login } from './login';

describe('Login (integration)', () => {
  let fixture: ComponentFixture<Login>;
  const authStore = {
    login: vi.fn(),
    error: () => null,
    loading: () => false,
  };

  beforeEach(async () => {
    authStore.login.mockReset();
    await TestBed.configureTestingModule({
      imports: [Login],
      providers: [
        { provide: AuthStore, useValue: authStore },
        provideRouter([]),
        provideNoopAnimations(),
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(Login);
    fixture.detectChanges();
  });

  it('renders the email and password fields', () => {
    const inputs = fixture.nativeElement.querySelectorAll('app-text-field input');
    expect(inputs.length).toBe(2);
  });

  it('submits the credentials to the store', () => {
    fixture.componentInstance.form.setValue({
      email: 'admin@agro.com',
      password: 'secret123',
    });
    fixture.detectChanges();

    (fixture.nativeElement.querySelector('button.submit-btn') as HTMLButtonElement).click();

    expect(authStore.login).toHaveBeenCalledWith({
      email: 'admin@agro.com',
      password: 'secret123',
    });
  });

  it('does not submit when the form is invalid', () => {
    (fixture.nativeElement.querySelector('button.submit-btn') as HTMLButtonElement).click();
    expect(authStore.login).not.toHaveBeenCalled();
  });
});
