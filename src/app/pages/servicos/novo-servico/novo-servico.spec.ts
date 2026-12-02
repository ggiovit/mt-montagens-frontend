import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { NovoServico } from './novo-servico';

describe('NovoServico', () => {
  it('should render the service form', async () => {
    await TestBed.configureTestingModule({ imports: [NovoServico], providers: [provideRouter([])] }).compileComponents();
    const fixture = TestBed.createComponent(NovoServico);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Novo serviço');
  });
});
