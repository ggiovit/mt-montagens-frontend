import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Cliente, ClienteService } from '../../services/cliente.service';

@Component({
  selector: 'app-clientes',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './clientes.html',
  styleUrl: './clientes.css'
})
export class Clientes implements OnInit {
  private readonly clienteService = inject(ClienteService);
  readonly clientes = signal<Cliente[]>([]);
  readonly carregando = signal(false);
  readonly erro = signal('');

  readonly itensPorPagina = 5;
  busca = '';
  paginaAtual = 1;
  ordem: 'asc' | 'desc' = 'asc';
  clienteSelecionado: Cliente | null = null;

  ngOnInit(): void {
    this.carregarClientes();
  }

  carregarClientes(): void {
    this.carregando.set(true);
    this.erro.set('');
    this.clienteService.listar().subscribe({
      next: resposta => {
        this.clientes.set(resposta.data ?? []);
        this.carregando.set(false);
      },
      error: () => {
        this.erro.set('Não foi possível carregar os clientes. Tente novamente.');
        this.carregando.set(false);
      }
    });
  }

  get filtrados(): Cliente[] {
    const termo = this.normalizar(this.busca);
    return this.clientes()
      .filter(cliente =>
        [cliente.nome, cliente.telefone, cliente.endereco]
          .some(valor => this.normalizar(valor ?? '').includes(termo))
      )
      .sort((a, b) => this.ordem === 'asc'
        ? a.nome.localeCompare(b.nome, 'pt-BR')
        : b.nome.localeCompare(a.nome, 'pt-BR'));
  }

  get totalPaginas(): number {
    return Math.max(1, Math.ceil(this.filtrados.length / this.itensPorPagina));
  }

  get pagina(): number {
    return Math.min(this.paginaAtual, this.totalPaginas);
  }

  get clientesPaginados(): Cliente[] {
    const inicio = (this.pagina - 1) * this.itensPorPagina;
    return this.filtrados.slice(inicio, inicio + this.itensPorPagina);
  }

  get inicioExibicao(): number {
    return this.filtrados.length === 0 ? 0 : (this.pagina - 1) * this.itensPorPagina + 1;
  }

  get fimExibicao(): number {
    return Math.min(this.pagina * this.itensPorPagina, this.filtrados.length);
  }

  get paginas(): number[] {
    return Array.from({ length: this.totalPaginas }, (_, indice) => indice + 1);
  }

  aoBuscar(): void {
    this.paginaAtual = 1;
  }

  ordenarPorNome(): void {
    this.ordem = this.ordem === 'asc' ? 'desc' : 'asc';
    this.paginaAtual = 1;
  }

  irParaPagina(numero: number): void {
    if (numero >= 1 && numero <= this.totalPaginas) this.paginaAtual = numero;
  }

  iniciais(nome: string): string {
    return nome.split(/\s+/).filter(Boolean).slice(0, 2).map(parte => parte[0].toUpperCase()).join('');
  }

  ver(cliente: Cliente): void {
    this.clienteSelecionado = cliente;
  }

  fecharDetalhes(): void {
    this.clienteSelecionado = null;
  }

  private normalizar(texto: string): string {
    return texto.toLocaleLowerCase('pt-BR').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }
}
