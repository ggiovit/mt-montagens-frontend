import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { NovoCliente } from './novo-cliente';

describe('NovoCliente', () => {
  let component: NovoCliente;
  let fixture: ComponentFixture<NovoCliente>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NovoCliente],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()]
    }).compileComponents();
    fixture = TestBed.createComponent(NovoCliente);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create the registration form', () => {
    expect(component).toBeTruthy();
    expect(fixture.nativeElement.textContent).toContain('Novo cliente');
  });
});
