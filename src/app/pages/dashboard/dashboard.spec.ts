import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Dashboard } from './dashboard';
import { ClientesStore } from '../clientes/clientes-store.service';
import { ServicosStore } from '../servicos/servicos-store.service';
import { RecebimentosStore } from '../recebimentos/recebimentos-store.service';

describe('Dashboard', () => {
  it('mostra totais calculados a partir dos módulos', async () => {
    await TestBed.configureTestingModule({
      imports: [Dashboard],
      providers: [provideRouter([])]
    }).compileComponents();
    const fixture = TestBed.createComponent(Dashboard);
    const dashboard = fixture.componentInstance;
    const clientes = TestBed.inject(ClientesStore);
    const servicos = TestBed.inject(ServicosStore);
    const recebimentos = TestBed.inject(RecebimentosStore);
    fixture.detectChanges();

    expect(dashboard.resumo().clientes).toBe(clientes.clientes().length);
    expect(dashboard.resumo().servicos).toBe(servicos.servicos().length);
    const esperado = recebimentos.recebimentos()
      .filter(item => item.status === 'concluido')
      .reduce((total, item) => total + item.valor, 0);
    expect(dashboard.resumo().totalRecebido).toBe(esperado);
    expect(dashboard.atividades().length).toBeLessThanOrEqual(5);
    expect(dashboard.totalRecebimentosFormatado()).toContain('R$');
    expect(recebimentos.recebimentos()).toBeDefined();
  });
});
