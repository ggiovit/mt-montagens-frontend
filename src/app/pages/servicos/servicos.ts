import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Cliente, ClienteService } from '../../services/cliente.service';
import { Servico, ServicoService, StatusServico } from '../../services/servico.service';

@Component({
  selector: 'app-servicos',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './servicos.html',
  styleUrl: './servicos.css'
})
export class Servicos implements OnInit {
  private readonly servicoService = inject(ServicoService);
  private readonly clienteService = inject(ClienteService);
  readonly servicos = signal<Servico[]>([]);
  readonly clientes = signal<Cliente[]>([]);
  readonly carregando = signal(false);
  readonly erro = signal('');
  readonly itensPorPagina = 5;
  readonly statusOptions: { value: StatusServico; label: string }[] = [
    { value: 'agendado', label: 'Agendado' },
    { value: 'em_andamento', label: 'Em andamento' },
    { value: 'concluido', label: 'Concluído' },
    { value: 'cancelado', label: 'Cancelado' }
  ];

  busca = '';
  filtroStatus: 'todos' | StatusServico = 'todos';
  periodo: 'todos' | 'semana' | 'mes' = 'todos';
  paginaAtual = 1;
  selecionado: Servico | null = null;
  servicoParaExcluir: Servico | null = null;
  mensagemExclusao = '';

  ngOnInit(): void {
    this.carregando.set(true);
    this.servicoService.listar().subscribe({
      next: resposta => { this.servicos.set(resposta.data ?? []); this.carregando.set(false); },
      error: () => { this.erro.set('Não foi possível carregar os serviços.'); this.carregando.set(false); }
    });
    this.clienteService.listar().subscribe({
      next: resposta => this.clientes.set(resposta.data ?? [])
    });
  }

  nomeCliente(clienteId?: string | null): string {
    return this.clientes().find(cliente => cliente.id === clienteId)?.nome ?? 'Cliente não encontrado';
  }

  statusTexto(status: StatusServico): string {
    return this.statusOptions.find(opcao => opcao.value === status)?.label ?? status;
  }

  formatarData(data?: string): string {
    if (!data) return 'Não informada';
    const [dia, horario] = data.split('T');
    const [ano, mes, diaMes] = dia.split('-');
    return ano && mes && diaMes ? diaMes + '/' + mes + '/' + ano + (horario ? ' – ' + horario.slice(0, 5) : '') : data;
  }

  formatarValor(valor?: number): string {
    return (valor ?? 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  }

  get filtrados(): Servico[] {
    const termo = this.normalizar(this.busca);
    const hoje = new Date();
    return this.servicos()
      .filter(servico => {
        if (this.filtroStatus !== 'todos' && servico.status !== this.filtroStatus) return false;
        if (termo && ![servico.titulo, servico.descricao, this.nomeCliente(servico.clienteId)]
          .some(v => this.normalizar(v).includes(termo))) return false;
        if (this.periodo === 'todos') return true;
        const data = new Date(servico.dataInicio);
        if (Number.isNaN(data.getTime())) return false;
        if (this.periodo === 'mes') return data.getFullYear() === hoje.getFullYear() && data.getMonth() === hoje.getMonth();
        const inicio = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate());
        inicio.setDate(inicio.getDate() - (inicio.getDay() + 6) % 7);
        const fim = new Date(inicio);
        fim.setDate(inicio.getDate() + 7);
        return data >= inicio && data < fim;
      }).sort((a, b) => b.dataInicio.localeCompare(a.dataInicio));
  }

  get totalPaginas(): number { return Math.max(1, Math.ceil(this.filtrados.length / this.itensPorPagina)); }
  get pagina(): number { return Math.min(this.paginaAtual, this.totalPaginas); }
  get paginados(): Servico[] {
    const inicio = (this.pagina - 1) * this.itensPorPagina;
    return this.filtrados.slice(inicio, inicio + this.itensPorPagina);
  }
  get inicioExibicao(): number { return this.filtrados.length ? (this.pagina - 1) * this.itensPorPagina + 1 : 0; }
  get fimExibicao(): number { return Math.min(this.pagina * this.itensPorPagina, this.filtrados.length); }
  get paginas(): number[] { return Array.from({ length: this.totalPaginas }, (_, i) => i + 1); }
  mudarFiltro(): void { this.paginaAtual = 1; }
  filtrarStatus(status: 'todos' | StatusServico): void { this.filtroStatus = status; this.mudarFiltro(); }
  irParaPagina(numero: number): void { if (numero >= 1 && numero <= this.totalPaginas) this.paginaAtual = numero; }
  ver(servico: Servico): void { this.selecionado = servico; }
  fechar(): void { this.selecionado = null; }
  solicitarExclusao(servico: Servico): void {
    this.mensagemExclusao = '';
    this.servicoParaExcluir = servico;
  }
  cancelarExclusao(): void {
    this.servicoParaExcluir = null;
  }
  confirmarExclusao(): void {
    const servico = this.servicoParaExcluir;
    if (!servico) return;
    this.mensagemExclusao = 'A exclusão de serviços ainda não está disponível pela API.';
    this.servicoParaExcluir = null;
  }
  private normalizar(valor: string): string {
    return valor.toLocaleLowerCase('pt-BR').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }
}
