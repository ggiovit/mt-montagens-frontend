import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Login } from './login';

describe('Login', () => {
  let component: Login;
  let fixture: ComponentFixture<Login>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Login],
    }).compileComponents();

    fixture = TestBed.createComponent(Login);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('apresenta orientação real de recuperação sem simular envio', () => {
    fixture.detectChanges();
    const link = fixture.nativeElement.querySelector('.link-recuperacao') as HTMLButtonElement;
    const dialogo = fixture.nativeElement.querySelector('dialog.recuperacao-dialog') as HTMLDialogElement;
    expect(link).toBeTruthy();
    expect(dialogo).toBeTruthy();
    expect(dialogo.textContent).toContain('Recuperação de acesso');
    expect(dialogo.textContent).toContain('Nenhum e-mail será enviado');
  });
});
