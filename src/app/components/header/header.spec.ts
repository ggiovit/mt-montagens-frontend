import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Header } from './header';

describe('Header', () => {
  it('exibe o diálogo integrado de confirmação de saída', async () => {
    await TestBed.configureTestingModule({
      imports: [Header],
      providers: [provideRouter([])]
    }).compileComponents();
    const fixture = TestBed.createComponent(Header);
    fixture.detectChanges();

    const dialog = fixture.nativeElement.querySelector('dialog.logout-dialog') as HTMLDialogElement;
    expect(dialog).toBeTruthy();
    expect(dialog.getAttribute('aria-labelledby')).toBe('logout-title');
    expect(dialog.textContent).toContain('Sair do sistema?');
    expect(dialog.textContent).toContain('Cancelar');
    expect(dialog.textContent).toContain('Sim, sair');
  });
});
