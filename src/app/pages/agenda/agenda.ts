import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ClientesStore } from '../clientes/clientes-store.service';
import { Servico, ServicosStore, StatusServico } from '../servicos/servicos-store.service';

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
export class Agenda {
  readonly servicosStore = inject(ServicosStore);
  private readonly route = inject(ActivatedRoute);
  private readonly clientesStore = inject(ClientesStore);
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
  reagendando: Servico | null = null;
  cancelando: Servico | null = null;
  inicioReagendado = '';
  fimReagendado = '';
  erroReagendamento = '';
  mensagem = '';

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
    const eventos = this.servicosStore.servicos();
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

  get atendimentosDoDia(): Servico[] {
    return this.servicosStore.servicos()
      .filter(servico => servico.dataInicio.startsWith(this.dataSelecionada))
      .sort((a, b) => a.dataInicio.localeCompare(b.dataInicio));
  }

  mudarMes(diferenca: number): void {
    this.mesExibido = new Date(
      this.mesExibido.getFullYear(), this.mesExibido.getMonth() + diferenca, 1
    );
    this.dataSelecionada = this.paraISO(this.mesExibido);
    this.fecharAcoes();
  }

  selecionarDia(data: string): void {
    this.dataSelecionada = data;
    const [ano, mes] = data.split('-').map(Number);
    this.mesExibido = new Date(ano, mes - 1, 1);
    this.fecharAcoes();
  }

  cliente(servico: Servico): string {
    return this.clientesStore.encontrar(servico.clienteId)?.nome ?? 'Cliente não encontrado';
  }

  endereco(servico: Servico): string {
    return this.clientesStore.encontrar(servico.clienteId)?.endereco || 'Endereço não informado';
  }

  hora(data: string): string {
    return data.includes('T') ? data.split('T')[1].slice(0, 5) : '—';
  }

  statusVisual(servico: Servico): string {
    return servico.status === 'agendado' && servico.reagendado ? 'reagendado' : servico.status;
  }

  rotuloStatus(servico: Servico): string {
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

  iniciarReagendamento(servico: Servico): void {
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
    this.servicosStore.reagendar(servico.id, this.inicioReagendado, this.fimReagendado);
    this.selecionarDia(this.inicioReagendado.slice(0, 10));
    this.mensagem = 'Atendimento reagendado com sucesso.';
  }

  iniciarCancelamento(servico: Servico): void {
    this.fecharAcoes();
    this.mensagem = '';
    this.cancelando = servico;
  }

  confirmarCancelamento(): void {
    if (!this.cancelando) return;
    this.servicosStore.alterarStatus(this.cancelando.id, 'cancelado');
    this.fecharAcoes();
    this.mensagem = 'Atendimento cancelado. O registro permanece no histórico de serviços.';
  }

  atualizarStatus(servico: Servico, status: StatusServico): void {
    this.servicosStore.alterarStatus(servico.id, status);
    this.fecharAcoes();
    this.mensagem = status === 'concluido'
      ? 'Atendimento marcado como concluído.'
      : status === 'em_andamento' ? 'Atendimento marcado como em andamento.' : 'Status atualizado.';
  }

  private paraISO(data: Date): string {
    const ano = data.getFullYear();
    const mes = String(data.getMonth() + 1).padStart(2, '0');
    const dia = String(data.getDate()).padStart(2, '0');
    return ano + '-' + mes + '-' + dia;
  }
}
