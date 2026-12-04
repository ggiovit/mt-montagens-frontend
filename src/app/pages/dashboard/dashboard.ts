import { DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Cliente } from '../../services/cliente.service';
import { DashboardService } from '../../services/dashboard.service';
import { Servico, StatusServico } from '../../services/servico.service';

interface AgendamentoDashboard { id: string; data: string; servico: string; cliente: string; horario: string; status: string; }
interface AtividadeDashboard { id: string; tipo: 'servico' | 'recebimento'; titulo: string; descricao: string; data: string; }

@Component({
  selector: 'app-dashboard', standalone: true, imports: [RouterLink, DatePipe],
  templateUrl: './dashboard.html', styleUrl: './dashboard.css'
})
export class Dashboard implements OnInit {
  private readonly dashboardService = inject(DashboardService);
  private readonly hoje = new Date();
  readonly clientes = signal<Cliente[]>([]);
  readonly servicos = signal<Servico[]>([]);
  readonly carregando = signal(false);
  readonly erro = signal('');

  ngOnInit(): void {
    this.carregando.set(true);
    this.dashboardService.carregar().subscribe({
      next: dados => { this.clientes.set(dados.clientes); this.servicos.set(dados.servicos); this.carregando.set(false); },
      error: () => { this.erro.set('Não foi possível carregar os dados do dashboard.'); this.carregando.set(false); }
    });
  }

  readonly resumo = computed(() => {
    const inicioSemana = new Date(this.hoje.getFullYear(), this.hoje.getMonth(), this.hoje.getDate());
    inicioSemana.setDate(inicioSemana.getDate() - (inicioSemana.getDay() + 6) % 7);
    const fimSemana = new Date(inicioSemana); fimSemana.setDate(fimSemana.getDate() + 7);
    const servicos = this.servicos();
    return {
      clientes: this.clientes().length,
      servicos: servicos.length,
      agendamentosSemana: servicos.filter(item => item.status !== 'cancelado' && this.entreDatas(item.dataInicio, inicioSemana, fimSemana)).length,
      totalRecebido: servicos.filter(item => item.status === 'concluido').reduce((total, item) => total + (item.valor ?? 0), 0)
    };
  });

  readonly agendamentos = computed<AgendamentoDashboard[]>(() => {
    const inicio = new Date(this.hoje.getFullYear(), this.hoje.getMonth(), this.hoje.getDate());
    return this.servicos().filter(item => item.status !== 'concluido' && item.status !== 'cancelado' && new Date(item.dataInicio) >= inicio)
      .sort((a, b) => a.dataInicio.localeCompare(b.dataInicio)).slice(0, 5).map(item => ({
        id: item.id, data: item.dataInicio, servico: item.titulo, cliente: this.nomeCliente(item),
        horario: item.dataInicio.split('T')[1]?.slice(0, 5) ?? '—', status: this.statusTexto(item.status)
      }));
  });

  readonly atividades = computed<AtividadeDashboard[]>(() => this.servicos()
    .filter(item => this.dataValida(item.updatedAt ?? item.createdAt ?? item.dataInicio))
    .map(item => ({
      id: 'servico-' + item.id,
      tipo: (item.status === 'concluido' ? 'recebimento' : 'servico') as 'servico' | 'recebimento',
      titulo: item.status === 'concluido' ? 'Recebimento concluído' : 'Serviço atualizado',
      descricao: item.titulo + ' · ' + this.nomeCliente(item),
      data: item.updatedAt ?? item.createdAt ?? item.dataInicio
    })).sort((a, b) => b.data.localeCompare(a.data)).slice(0, 5));

  readonly totalRecebimentosFormatado = computed(() => this.resumo().totalRecebido.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }));

  private nomeCliente(servico: Servico): string { return this.clientes().find(item => item.id === servico.clienteId)?.nome ?? 'Cliente não encontrado'; }
  private statusTexto(status: StatusServico): string { return ({ agendado: 'Agendado', em_andamento: 'Em andamento', concluido: 'Concluído', cancelado: 'Cancelado' } as Record<StatusServico, string>)[status]; }
  private dataValida(data?: string): boolean { return !!data && !Number.isNaN(new Date(data).getTime()); }
  private entreDatas(valor: string, inicio: Date, fim: Date): boolean { const data = new Date(valor); return !Number.isNaN(data.getTime()) && data >= inicio && data < fim; }
}
