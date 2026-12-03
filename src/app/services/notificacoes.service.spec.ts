import { TestBed } from '@angular/core/testing';
import { ClientesStore } from '../pages/clientes/clientes-store.service';
import { RecebimentosStore } from '../pages/recebimentos/recebimentos-store.service';
import { ServicosStore } from '../pages/servicos/servicos-store.service';
import { NotificacoesService } from './notificacoes.service';

function dataRelativa(dias: number): string {
  const hoje = new Date();
  const dia = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() + dias);
  return [dia.getFullYear(), String(dia.getMonth() + 1).padStart(2, '0'),
    String(dia.getDate()).padStart(2, '0')].join('-');
}

describe('NotificacoesService', () => {
  it('gera avisos de agendamento e recebimento e reage às alterações', () => {
    const notificacoes = TestBed.inject(NotificacoesService);
    const clientes = TestBed.inject(ClientesStore);
    const servicos = TestBed.inject(ServicosStore);
    const recebimentos = TestBed.inject(RecebimentosStore);

    clientes.clientes.set([{
      id: 'cliente-teste', nome: 'Cliente de Teste', telefone: '', email: '', endereco: ''
    }]);
    servicos.servicos.set([{
      id: 'servico-teste', clienteId: 'cliente-teste', titulo: 'Montagem de armário',
      descricao: '', dataInicio: dataRelativa(1) + 'T10:00',
      dataFim: '', status: 'agendado', valor: 250, historico: []
    }]);
    recebimentos.recebimentos.set([{
      id: 'recebimento-teste', servicoId: 'servico-teste', data: dataRelativa(-3),
      formaPagamento: 'pix', valor: 250, status: 'pendente', observacoes: ''
    }]);

    notificacoes.atualizarData();
    expect(notificacoes.total()).toBe(2);
    expect(notificacoes.avisos().some(aviso => aviso.tipo === 'atendimento_amanha')).toBe(true);
    expect(notificacoes.avisos().some(aviso => aviso.tipo === 'recebimento_atrasado')).toBe(true);
    expect(notificacoes.avisos().find(aviso => aviso.tipo === 'recebimento_atrasado')?.rota)
      .toBe('/recebimentos/recebimento-teste/detalhes');

    recebimentos.recebimentos.update(itens => itens.map(item => ({ ...item, status: 'concluido' as const })));
    expect(notificacoes.total()).toBe(1);
    servicos.servicos.update(itens => itens.map(item => ({ ...item, status: 'cancelado' as const })));
    expect(notificacoes.total()).toBe(0);
  });

  it('não notifica pagamentos pendentes sem vencimento válido', () => {
    const notificacoes = TestBed.inject(NotificacoesService);
    const servicos = TestBed.inject(ServicosStore);
    const recebimentos = TestBed.inject(RecebimentosStore);
    servicos.servicos.set([]);
    recebimentos.recebimentos.set([{
      id: 'r', servicoId: 's', data: 'data-invalida',
      formaPagamento: 'pix', valor: 100, status: 'pendente', observacoes: ''
    }]);
    expect(notificacoes.total()).toBe(0);
  });
});
