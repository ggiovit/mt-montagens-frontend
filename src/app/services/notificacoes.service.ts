import { computed, inject, Injectable, signal } from '@angular/core';
import { ClientesStore } from '../pages/clientes/clientes-store.service';
import { ServicosStore } from '../pages/servicos/servicos-store.service';
import { RecebimentosStore } from '../pages/recebimentos/recebimentos-store.service';

export type TipoNotificacao =
  'atendimento_hoje' | 'atendimento_amanha' |
  'servico_atrasado' | 'recebimento_atrasado' | 'recebimento_proximo';

export interface Notificacao {
  id: string;
  tipo: TipoNotificacao;
  titulo: string;
  descricao: string;
  rota: string;
  data: string;
  prioridade: number;
}

function diaLocal(data: Date): string {
  return [data.getFullYear(), String(data.getMonth() + 1).padStart(2, '0'),
    String(data.getDate()).padStart(2, '0')].join('-');
}

function dataValida(data: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) return false;
  const [ano, mes, dia] = data.split('-').map(Number);
  const objeto = new Date(ano, mes - 1, dia);
  return objeto.getFullYear() === ano && objeto.getMonth() === mes - 1 && objeto.getDate() === dia;
}

function acrescentarDias(data: string, dias: number): string {
  const [ano, mes, dia] = data.split('-').map(Number);
  const objeto = new Date(ano, mes - 1, dia + dias);
  return diaLocal(objeto);
}

function diferencaDias(data: string, referencia: string): number {
  const inicio = new Date(referencia + 'T12:00:00').getTime();
  const fim = new Date(data + 'T12:00:00').getTime();
  return Math.round((fim - inicio) / 86400000);
}

@Injectable({ providedIn: 'root' })
export class NotificacoesService {
  private readonly clientes = inject(ClientesStore);
  private readonly servicos = inject(ServicosStore);
  private readonly recebimentos = inject(RecebimentosStore);

  private readonly diaReferencia = signal(diaLocal(new Date()));

  /** Atualizado ao abrir o painel, para não depender de timers. */
  atualizarData(): void {
    this.diaReferencia.set(diaLocal(new Date()));
  }

  readonly avisos = computed<Notificacao[]>(() => {
    const hoje = this.diaReferencia();
    const amanha = acrescentarDias(hoje, 1);
    const avisos: Notificacao[] = [];

    for (const servico of this.servicos.servicos()) {
      const data = servico.dataInicio.slice(0, 10);
      if (!dataValida(data) || servico.status === 'concluido' || servico.status === 'cancelado') continue;

      const nome = this.clientes.encontrar(servico.clienteId)?.nome ?? 'Cliente não encontrado';
      const hora = servico.dataInicio.split('T')[1]?.slice(0, 5);
      const horario = hora ? ' às ' + hora : '';
      const rotaAgenda = '/agenda?data=' + data;

      if (data === hoje || data === amanha) {
        const ehHoje = data === hoje;
        avisos.push({
          id: 'agenda-' + servico.id + '-' + data,
          tipo: ehHoje ? 'atendimento_hoje' : 'atendimento_amanha',
          titulo: ehHoje ? 'Atendimento hoje' : 'Atendimento amanhã',
          descricao: servico.titulo + ' para ' + nome + horario + '.',
          rota: rotaAgenda,
          data,
          prioridade: ehHoje ? 1 : 2
        });
      } else if (data < hoje) {
        const atraso = -diferencaDias(data, hoje);
        avisos.push({
          id: 'servico-atrasado-' + servico.id + '-' + data,
          tipo: 'servico_atrasado',
          titulo: 'Atendimento em atraso',
          descricao: servico.titulo + ' para ' + nome + ' está há ' + atraso +
            (atraso === 1 ? ' dia' : ' dias') + ' sem conclusão registrada.',
          rota: '/servicos/' + encodeURIComponent(servico.id) + '/editar',
          data,
          prioridade: 3
        });
      }
    }

    for (const recebimento of this.recebimentos.recebimentos()) {
      if (recebimento.status !== 'pendente' || !dataValida(recebimento.data)) continue;
      const diferenca = diferencaDias(recebimento.data, hoje);
      if (diferenca > 3) continue;

      const servico = this.servicos.encontrar(recebimento.servicoId);
      const cliente = servico ? this.clientes.encontrar(servico.clienteId)?.nome : undefined;
      const nomeCliente = cliente ?? 'Cliente não encontrado';
      const valor = recebimento.valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
      const rota = '/recebimentos/' + encodeURIComponent(recebimento.id) + '/detalhes';

      if (diferenca < 0) {
        const atraso = -diferenca;
        avisos.push({
          id: 'pagamento-atrasado-' + recebimento.id + '-' + recebimento.data,
          tipo: 'recebimento_atrasado',
          titulo: 'Recebimento atrasado',
          descricao: nomeCliente + ': ' + valor + ' com ' + atraso +
            (atraso === 1 ? ' dia' : ' dias') + ' de atraso.',
          rota, data: recebimento.data, prioridade: 0
        });
      } else {
        const prazo = diferenca === 0 ? 'vence hoje' :
          diferenca === 1 ? 'vence amanhã' : 'vence em ' + diferenca + ' dias';
        avisos.push({
          id: 'pagamento-proximo-' + recebimento.id + '-' + recebimento.data,
          tipo: 'recebimento_proximo',
          titulo: 'Recebimento próximo do vencimento',
          descricao: nomeCliente + ': ' + valor + ' ' + prazo + '.',
          rota, data: recebimento.data, prioridade: 4
        });
      }
    }

    return avisos.sort((a, b) => a.prioridade - b.prioridade ||
      a.data.localeCompare(b.data) || a.id.localeCompare(b.id));
  });

  readonly total = computed(() => this.avisos().length);
}
