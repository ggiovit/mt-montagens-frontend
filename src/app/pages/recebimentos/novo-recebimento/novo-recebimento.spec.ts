import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { NovoRecebimento } from './novo-recebimento';

describe('NovoRecebimento', () => {
  it('exibe o formulário de novo recebimento', async () => {
    await TestBed.configureTestingModule({ imports: [NovoRecebimento], providers: [provideRouter([])] }).compileComponents();
    const fixture = TestBed.createComponent(NovoRecebimento);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Novo recebimento');
  });
});
