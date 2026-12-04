import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { Cliente, ClienteService } from '../../services/cliente.service';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Servico, ServicoService, StatusServico } from '../../services/servico.service';
import { Recebimento, StatusRecebimento } from './recebimentos-store.service';

@Component({
  selector: 'app-recebimentos',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './recebimentos.html',
  styleUrl: './recebimentos.css'
})
export class Recebimentos implements OnInit {
  private readonly servicoService = inject(ServicoService);
  private readonly clienteService = inject(ClienteService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  readonly servicos = signal<Servico[]>([]);
  readonly clientes = signal<Cliente[]>([]);
  readonly carregando = signal(false);
  readonly erro = signal('');

  readonly itensPorPagina = 5;
  dataInicio = '';
  dataFim = '';
  filtroStatus: 'todos' | StatusRecebimento = 'todos';
  paginaAtual = 1;
  selecionado: Recebimento | null = null;
  recebimentoParaExcluir: Recebimento | null = null;
  mensagemExclusao = '';

  ngOnInit(): void {
    // Reage a mudanças de ID mesmo quando o Angular reutiliza esta página.
    this.route.paramMap.subscribe(() => this.sincronizarDetalhesComRota());
    this.route.queryParamMap.subscribe(() => this.sincronizarDetalhesComRota());
    this.carregando.set(true);
    forkJoin({ servicos: this.servicoService.listar(), clientes: this.clienteService.listar() }).subscribe({
      next: resposta => {
        this.servicos.set(resposta.servicos.data ?? []);
        this.clientes.set(resposta.clientes.data ?? []);
        this.carregando.set(false);
        this.sincronizarDetalhesComRota();
      },
      error: () => { this.erro.set('Não foi possível carregar os dados financeiros.'); this.carregando.set(false); }
    });
  }

  private sincronizarDetalhesComRota(): void {
    const id = this.route.snapshot.paramMap.get('id')
      ?? this.route.snapshot.queryParamMap.get('detalhe');
    const servico = id ? this.servicos().find(item => item.id === id) : undefined;
    this.selecionado = servico ? this.comoRecebimento(servico) : null;
  }

  private comoRecebimento(servico: Servico): Recebimento {
    return { id: servico.id, servicoId: servico.id, data: servico.dataInicio.slice(0, 10), valor: servico.valor ?? 0, status: servico.status === 'concluido' ? 'concluido' : 'pendente', observacoes: servico.descricao ?? '' };
  }

  get filtrados(): Recebimento[] {
    return this.servicos().map(servico => this.comoRecebimento(servico))
      .filter(item =>
        (this.filtroStatus === 'todos' || item.status === this.filtroStatus) &&
        (!this.dataInicio || item.data >= this.dataInicio) &&
        (!this.dataFim || item.data <= this.dataFim))
      .sort((a, b) => b.data.localeCompare(a.data));
  }

  get totalRecebido(): number {
    return this.filtrados.filter(item => item.status === 'concluido')
      .reduce((total, item) => total + item.valor, 0);
  }

  get totalConcluidos(): number {
    return this.filtrados.filter(item => item.status === 'concluido').length;
  }

  get totalPendentes(): number {
    return this.filtrados.filter(item => item.status === 'pendente').length;
  }

  get totalPaginas(): number { return Math.max(1, Math.ceil(this.filtrados.length / this.itensPorPagina)); }
  get pagina(): number { return Math.min(this.paginaAtual, this.totalPaginas); }
  get paginas(): number[] { return Array.from({ length: this.totalPaginas }, (_, i) => i + 1); }
  get paginados(): Recebimento[] {
    const offset = (this.pagina - 1) * this.itensPorPagina;
    return this.filtrados.slice(offset, offset + this.itensPorPagina);
  }
  get inicioExibicao(): number { return this.filtrados.length ? (this.pagina - 1) * this.itensPorPagina + 1 : 0; }
  get fimExibicao(): number { return Math.min(this.pagina * this.itensPorPagina, this.filtrados.length); }

  nomeCliente(item: Recebimento): string {
    const servico = this.servicos().find(itemServico => itemServico.id === item.servicoId);
    if (!servico?.clienteId) return 'Cliente não informado';
    return this.clientes().find(cliente => cliente.id === String(servico.clienteId))?.nome ?? 'Cliente não encontrado';
  }

  nomeServico(item: Recebimento): string {
    return this.servicos().find(servico => servico.id === item.servicoId)?.titulo ?? 'Serviço não encontrado';
  }

  dataFormatada(data: string): string {
    const [ano, mes, dia] = data.split('-');
    return ano && mes && dia ? dia + '/' + mes + '/' + ano : data;
  }

  dinheiro(valor: number): string {
    return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  }

  statusTexto(status: StatusRecebimento): string {
    return status === 'concluido' ? 'Concluído' : 'Pendente';
  }

  atualizarFiltros(): void { this.paginaAtual = 1; }
  limparFiltros(): void { this.dataInicio = ''; this.dataFim = ''; this.filtroStatus = 'todos'; this.atualizarFiltros(); }
  irParaPagina(numero: number): void { if (numero >= 1 && numero <= this.totalPaginas) this.paginaAtual = numero; }

  ver(item: Recebimento): void { this.selecionado = item; }
  fecharDetalhes(): void {
    this.selecionado = null;
    // Sai da URL de visualização, impedindo que o modal anterior reapareça.
    if (this.route.snapshot.paramMap.has('id') || this.route.snapshot.queryParamMap.has('detalhe')) {
      void this.router.navigate(['/recebimentos'], { replaceUrl: true });
    }
  }
  solicitarExclusao(item: Recebimento): void {
    this.mensagemExclusao = '';
    this.recebimentoParaExcluir = item;
  }
  cancelarExclusao(): void { this.recebimentoParaExcluir = null; }
  confirmarExclusao(): void {
    const item = this.recebimentoParaExcluir;
    if (!item) return;
    this.recebimentoParaExcluir = null;
    this.fecharDetalhes();
    this.mensagemExclusao = 'Recebimentos são derivados dos serviços e não podem ser excluídos separadamente.';
  }
}
