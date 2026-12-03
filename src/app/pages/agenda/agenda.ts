import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AgendaService, Compromisso } from '../../services/agenda.service';
import { ServicoService, StatusServico } from '../../services/servico.service';

type AgendaItem = Compromisso & { id: string; dataInicio: string; dataFim: string; clienteId: string | null; titulo: string; descricao: string; status: StatusServico };

interface DiaCalendario {
  data: string;
  numero: number;
  mesAtual: boolean;
  hoje: boolean;
  selecionado: boolean;
  compromissos: number;
}

@Component({
  selector: 'app-agenda',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './agenda.html',
  styleUrl: './agenda.css'
})
export class Agenda implements OnInit {
  private readonly agendaService = inject(AgendaService);
  private readonly servicoService = inject(ServicoService);
  readonly compromissos = signal<AgendaItem[]>([]);
  readonly carregando = signal(false);
  readonly erro = signal('');
  private readonly route = inject(ActivatedRoute);
  readonly diasSemana = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  readonly legenda = [
    { status: 'agendado', nome: 'Agendado', descricao: 'Serviço confirmado na agenda' },
    { status: 'em_andamento', nome: 'Em andamento', descricao: 'Serviço em execução' },
    { status: 'reagendado', nome: 'Reagendado', descricao: 'Serviço remarcado' },
    { status: 'concluido', nome: 'Concluído', descricao: 'Serviço finalizado' },
    { status: 'cancelado', nome: 'Cancelado', descricao: 'Atendimento cancelado' }
  ];

  private readonly hoje = new Date();
  dataSelecionada = this.paraISO(this.hoje);
  mesExibido = new Date(this.hoje.getFullYear(), this.hoje.getMonth(), 1);
  menuAberto: string | null = null;
  reagendando: AgendaItem | null = null;
  cancelando: AgendaItem | null = null;
  inicioReagendado = '';
  fimReagendado = '';
  erroReagendamento = '';
  mensagem = '';

  ngOnInit(): void { this.carregarAgenda(); }

  private carregarAgenda(): void {
    this.carregando.set(true);
    this.agendaService.consultar({ visao: 'mes', data: this.paraISO(this.mesExibido) }).subscribe({
      next: resposta => { this.compromissos.set(resposta.data.compromissos.map(item => this.adaptar(item))); this.carregando.set(false); },
      error: () => { this.erro.set('Não foi possível carregar a agenda.'); this.carregando.set(false); }
    });
  }

  private adaptar(item: Compromisso): AgendaItem {
    return { ...item, id: item.eventoId, dataInicio: item.data, dataFim: item.dataFim ?? '', clienteId: item.cliente?.id ?? null, titulo: item.titulo, descricao: item.descricao, status: item.statusServico };
  }

  constructor() {
    this.route.queryParamMap.subscribe(params => {
      const data = params.get('data');
      if (data && /^\d{4}-\d{2}-\d{2}$/.test(data)) {
        const [ano, mes, dia] = data.split('-').map(Number);
        const valida = new Date(ano, mes - 1, dia);
        if (valida.getFullYear() === ano && valida.getMonth() === mes - 1 && valida.getDate() === dia) {
          this.selecionarDia(data);
        }
      }
    });
  }

  get hojeISO(): string { return this.paraISO(this.hoje); }

  get tituloMes(): string {
    const formato = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' });
    const titulo = formato.format(this.mesExibido);
    return titulo.charAt(0).toUpperCase() + titulo.slice(1);
  }

  get tituloDia(): string {
    const [ano, mes, dia] = this.dataSelecionada.split('-').map(Number);
    const data = new Date(ano, mes - 1, dia);
    const texto = new Intl.DateTimeFormat('pt-BR', {
      weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
    }).format(data);
    return texto.charAt(0).toUpperCase() + texto.slice(1);
  }

  get diasCalendario(): DiaCalendario[] {
    const primeiro = new Date(this.mesExibido.getFullYear(), this.mesExibido.getMonth(), 1);
    const ultimoDia = new Date(primeiro.getFullYear(), primeiro.getMonth() + 1, 0).getDate();
    const quantidade = Math.ceil((primeiro.getDay() + ultimoDia) / 7) * 7;
    const eventos = this.compromissos();
    return Array.from({ length: quantidade }, (_, indice) => {
      const dia = new Date(primeiro.getFullYear(), primeiro.getMonth(), indice - primeiro.getDay() + 1);
      const data = this.paraISO(dia);
      return {
        data,
        numero: dia.getDate(),
        mesAtual: dia.getMonth() === primeiro.getMonth(),
        hoje: data === this.paraISO(this.hoje),
        selecionado: data === this.dataSelecionada,
        compromissos: eventos.filter(servico => servico.dataInicio.startsWith(data)).length
      };
    });
  }

  get atendimentosDoDia(): AgendaItem[] {
    return this.compromissos()
      .filter(servico => servico.dataInicio.startsWith(this.dataSelecionada))
      .sort((a, b) => a.dataInicio.localeCompare(b.dataInicio));
  }

  mudarMes(diferenca: number): void {
    this.mesExibido = new Date(
      this.mesExibido.getFullYear(), this.mesExibido.getMonth() + diferenca, 1
    );
    this.dataSelecionada = this.paraISO(this.mesExibido);
    this.carregarAgenda();
    this.fecharAcoes();
  }

  selecionarDia(data: string): void {
    this.dataSelecionada = data;
    const [ano, mes] = data.split('-').map(Number);
    this.mesExibido = new Date(ano, mes - 1, 1);
    this.fecharAcoes();
  }

  cliente(servico: AgendaItem): string {
    return servico.cliente?.nome ?? 'Cliente não encontrado';
  }

  endereco(servico: AgendaItem): string {
    return servico.endereco || 'Endereço não informado';
  }

  hora(data: string): string {
    return data.includes('T') ? data.split('T')[1].slice(0, 5) : '—';
  }

  statusVisual(servico: AgendaItem): string {
    return servico.status;
  }

  rotuloStatus(servico: AgendaItem): string {
    return this.legenda.find(item => item.status === this.statusVisual(servico))?.nome ?? 'Agendado';
  }

  alternarMenu(id: string): void {
    this.menuAberto = this.menuAberto === id ? null : id;
  }

  fecharAcoes(): void {
    this.menuAberto = null;
    this.reagendando = null;
    this.cancelando = null;
    this.erroReagendamento = '';
  }

  iniciarReagendamento(servico: AgendaItem): void {
    this.fecharAcoes();
    this.mensagem = '';
    this.reagendando = servico;
    this.inicioReagendado = servico.dataInicio;
    this.fimReagendado = servico.dataFim;
  }

  salvarReagendamento(): void {
    if (!this.reagendando) return;
    if (!this.inicioReagendado ||
      (this.fimReagendado && this.fimReagendado < this.inicioReagendado)) {
      this.erroReagendamento = 'Informe uma data válida. O término não pode ser anterior ao início.';
      return;
    }
    const servico = this.reagendando;
    if (this.inicioReagendado === servico.dataInicio && this.fimReagendado === servico.dataFim) {
      this.erroReagendamento = 'Altere a data ou o horário para reagendar.';
      return;
    }
    this.servicoService.reagendar(servico.servicoId, { dataInicio: this.inicioReagendado, dataFim: this.fimReagendado }).subscribe({
      next: () => { this.fecharAcoes(); this.selecionarDia(this.inicioReagendado.slice(0, 10)); this.carregarAgenda(); this.mensagem = 'A agenda foi atualizada.'; },
      error: () => { this.erroReagendamento = 'Não foi possível atualizar a agenda.'; }
    });
  }

  iniciarCancelamento(servico: AgendaItem): void {
    this.fecharAcoes();
    this.mensagem = '';
    this.cancelando = servico;
  }

  confirmarCancelamento(): void {
    if (!this.cancelando) return;
    this.servicoService.alterarStatus(this.cancelando.servicoId, 'cancelado').subscribe({
      next: () => { this.fecharAcoes(); this.carregarAgenda(); this.mensagem = 'Atendimento cancelado.'; },
      error: () => { this.erro.set('Não foi possível cancelar o atendimento.'); }
    });
  }

  atualizarStatus(servico: AgendaItem, status: StatusServico): void {
    this.servicoService.alterarStatus(servico.servicoId, status).subscribe({
      next: () => { this.fecharAcoes(); this.carregarAgenda(); this.mensagem = status === 'concluido' ? 'Atendimento marcado como concluído.' : status === 'em_andamento' ? 'Atendimento marcado como em andamento.' : 'Status atualizado.'; },
      error: () => { this.erro.set('Não foi possível atualizar o status.'); }
    });
  }

  private paraISO(data: Date): string {
    const ano = data.getFullYear();
    const mes = String(data.getMonth() + 1).padStart(2, '0');
    const dia = String(data.getDate()).padStart(2, '0');
    return ano + '-' + mes + '-' + dia;
  }
}
