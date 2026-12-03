import { DatePipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ClientesStore } from '../clientes/clientes-store.service';
import { Servico, ServicosStore, StatusServico } from '../servicos/servicos-store.service';
import { RecebimentosStore } from '../recebimentos/recebimentos-store.service';

interface AgendamentoDashboard {
  id: string;
  data: string;
  servico: string;
  cliente: string;
  horario: string;
  status: string;
}

interface AtividadeDashboard {
  id: string;
  tipo: 'servico' | 'recebimento';
  titulo: string;
  descricao: string;
  data: string;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink, DatePipe],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard {
  private readonly clientesStore = inject(ClientesStore);
  private readonly servicosStore = inject(ServicosStore);
  private readonly recebimentosStore = inject(RecebimentosStore);
  private readonly hoje = new Date();

  readonly resumo = computed(() => {
    const servicos = this.servicosStore.servicos();
    const recebimentos = this.recebimentosStore.recebimentos();
    const inicioSemana = new Date(this.hoje.getFullYear(), this.hoje.getMonth(), this.hoje.getDate());
    inicioSemana.setDate(inicioSemana.getDate() - (inicioSemana.getDay() + 6) % 7);
    const fimSemana = new Date(inicioSemana);
    fimSemana.setDate(fimSemana.getDate() + 7);

    return {
      clientes: this.clientesStore.clientes().length,
      servicos: servicos.length,
      agendamentosSemana: servicos.filter(servico => {
        if (servico.status === 'cancelado') return false;
        const data = new Date(servico.dataInicio);
        return !Number.isNaN(data.getTime()) && data >= inicioSemana && data < fimSemana;
      }).length,
      recebimentosMes: recebimentos
        .filter(item => item.status === 'concluido' && this.noMesAtual(item.data))
        .reduce((total, item) => total + item.valor, 0)
    };
  });

  readonly agendamentos = computed<AgendamentoDashboard[]>(() => {
    const inicio = new Date(this.hoje.getFullYear(), this.hoje.getMonth(), this.hoje.getDate());
    return this.servicosStore.servicos()
      .filter(item => {
        if (item.status === 'concluido' || item.status === 'cancelado') return false;
        const data = new Date(item.dataInicio);
        return !Number.isNaN(data.getTime()) && data >= inicio;
      })
      .sort((a, b) => a.dataInicio.localeCompare(b.dataInicio))
      .slice(0, 5)
      .map(item => ({
        id: item.id,
        data: item.dataInicio,
        servico: item.titulo,
        cliente: this.nomeCliente(item),
        horario: item.dataInicio.split('T')[1]?.slice(0, 5) ?? '—',
        status: this.statusTexto(item.status)
      }));
  });

  // Os registros existentes não têm data de criação. Somente eventos com data
  // registrada são exibidos, sem inventar um histórico de cadastros.
  readonly atividades = computed<AtividadeDashboard[]>(() => {
    const servicos = this.servicosStore.servicos();
    const eventos: AtividadeDashboard[] = [];

    for (const item of this.recebimentosStore.recebimentos()) {
      if (!this.dataValida(item.data)) continue;
      const servico = servicos.find(s => s.id === item.servicoId);
      eventos.push({
        id: 'recebimento-' + item.id,
        tipo: 'recebimento',
        titulo: item.status === 'concluido' ? 'Recebimento concluído' : 'Recebimento pendente',
        descricao: (servico?.titulo ?? 'Serviço não encontrado') + ' · ' +
          item.valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }),
        // Data de recebimento ou vencimento, não data de criação do cadastro.
        data: item.data + 'T12:00:00'
      });
    }

    for (const servico of servicos) {
      for (const [indice, mudanca] of servico.historico.entries()) {
        if (!this.dataValida(mudanca.data)) continue;
        eventos.push({
          id: 'status-' + servico.id + '-' + indice,
          tipo: 'servico',
          titulo: 'Status do serviço: ' + this.statusTexto(mudanca.status),
          descricao: servico.titulo + ' · ' + this.nomeCliente(servico),
          data: mudanca.data
        });
      }
    }

    return eventos.sort((a, b) => b.data.localeCompare(a.data)).slice(0, 5);
  });

  readonly totalRecebimentosFormatado = computed(() =>
    this.resumo().recebimentosMes.toLocaleString('pt-BR', {
      style: 'currency', currency: 'BRL'
    })
  );

  private nomeCliente(servico: Servico): string {
    return this.clientesStore.encontrar(servico.clienteId)?.nome ?? 'Cliente não encontrado';
  }

  private statusTexto(status: StatusServico): string {
    const nomes: Record<StatusServico, string> = {
      agendado: 'Agendado',
      em_andamento: 'Em andamento',
      concluido: 'Concluído',
      cancelado: 'Cancelado'
    };
    return nomes[status];
  }

  private noMesAtual(data: string): boolean {
    const anoMes = this.hoje.getFullYear() + '-' + String(this.hoje.getMonth() + 1).padStart(2, '0');
    return data.slice(0, 7) === anoMes;
  }

  private dataValida(data: string): boolean {
    return !Number.isNaN(new Date(data).getTime());
  }
}
