import { TestBed } from '@angular/core/testing';
import { RouterTestingHarness } from '@angular/router/testing';
import { provideRouter } from '@angular/router';
import { RecebimentosStore } from './recebimentos-store.service';
import { Recebimentos } from './recebimentos';

describe('Recebimentos', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Recebimentos],
      providers: [provideRouter([
        { path: 'recebimentos', component: Recebimentos },
        { path: 'recebimentos/:id/detalhes', component: Recebimentos }
      ])]
    }).compileComponents();
  });

  it('exibe o módulo de recebimentos', async () => {
    const fixture = TestBed.createComponent(Recebimentos);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Recebimentos');
  });

  it('abre o modal correto ao navegar entre notificações diferentes', async () => {
    const store = TestBed.inject(RecebimentosStore);
    store.recebimentos.set([
      { id: 'pagamento-a', servicoId: 'servico-a', data: '2026-11-19',
        formaPagamento: 'pix', valor: 100, status: 'pendente', observacoes: 'A' },
      { id: 'pagamento-b', servicoId: 'servico-b', data: '2026-11-20',
        formaPagamento: 'boleto', valor: 250, status: 'pendente', observacoes: 'B' }
    ]);

    const harness = await RouterTestingHarness.create();
    const primeira = await harness.navigateByUrl('/recebimentos/pagamento-a/detalhes', Recebimentos);
    expect(primeira.selecionado?.id).toBe('pagamento-a');
    expect(harness.routeNativeElement?.textContent).toContain('Detalhes do recebimento');

    const segunda = await harness.navigateByUrl('/recebimentos/pagamento-b/detalhes', Recebimentos);
    expect(segunda.selecionado?.id).toBe('pagamento-b');
    expect(harness.routeNativeElement?.textContent).toContain('R$ 250,00');

    segunda.fecharDetalhes();
    await harness.fixture.whenStable();
    expect(segunda.selecionado).toBeNull();
  });
});
