import { Component, inject } from '@angular/core';
import { combineLatest } from 'rxjs';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ClientesStore } from '../clientes/clientes-store.service';
import { ServicosStore } from '../servicos/servicos-store.service';
import { Recebimento, RecebimentosStore, StatusRecebimento, FormaPagamento } from './recebimentos-store.service';

@Component({
  selector: 'app-recebimentos',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './recebimentos.html',
  styleUrl: './recebimentos.css'
})
export class Recebimentos {
  readonly store = inject(RecebimentosStore);
  private readonly servicosStore = inject(ServicosStore);
  private readonly clientesStore = inject(ClientesStore);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly itensPorPagina = 5;
  dataInicio = '';
  dataFim = '';
  filtroStatus: 'todos' | StatusRecebimento = 'todos';
  paginaAtual = 1;
  selecionado: Recebimento | null = null;
  recebimentoParaExcluir: Recebimento | null = null;
  mensagemExclusao = '';

  constructor() {
    // A rota de detalhes abre exclusivamente a visualização (ícone de olho).
    // Acompanhamos ambas as rotas para atualizar o modal ao mudar de notificação
    // sem destruir e recriar o componente Angular.
    combineLatest([this.route.paramMap, this.route.queryParamMap]).subscribe(([params, query]) => {
      const id = params.get('id') ?? query.get('detalhe');
      this.selecionado = id ? this.store.encontrar(id) ?? null : null;
    });
  }

  get filtrados(): Recebimento[] {
    return this.store.recebimentos()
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
    const servico = this.servicosStore.encontrar(item.servicoId);
    return servico ? this.clientesStore.encontrar(servico.clienteId)?.nome ?? 'Cliente não encontrado' : 'Serviço não encontrado';
  }

  nomeServico(item: Recebimento): string {
    return this.servicosStore.encontrar(item.servicoId)?.titulo ?? 'Serviço não encontrado';
  }

  dataFormatada(data: string): string {
    const [ano, mes, dia] = data.split('-');
    return ano && mes && dia ? dia + '/' + mes + '/' + ano : data;
  }

  dinheiro(valor: number): string {
    return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  }

  formaTexto(forma: FormaPagamento): string {
    const textos: Record<FormaPagamento, string> = {
      pix: 'PIX', credito: 'Cartão de crédito', debito: 'Cartão de débito',
      boleto: 'Boleto', dinheiro: 'Dinheiro', transferencia: 'Transferência'
    };
    return textos[forma] ?? forma;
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
    this.store.excluir(item.id);
    this.recebimentoParaExcluir = null;
    this.fecharDetalhes();
    this.mensagemExclusao = 'Recebimento excluído com sucesso.';
    this.paginaAtual = Math.min(this.paginaAtual, this.totalPaginas);
  }
}
