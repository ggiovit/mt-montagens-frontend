import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Cliente, ClientesStore } from './clientes-store.service';
import { BuscaGlobalService } from '../../services/busca-global.service';

@Component({
  selector: 'app-clientes',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './clientes.html',
  styleUrl: './clientes.css'
})
export class Clientes {
  readonly store = inject(ClientesStore);
  readonly buscaGlobal = inject(BuscaGlobalService);
  readonly itensPorPagina = 5;
  get busca(): string { return this.buscaGlobal.termo(); }
  set busca(termo: string) { this.buscaGlobal.definir(termo); this.aoBuscar(); }
  paginaAtual = 1;
  ordem: 'asc' | 'desc' = 'asc';
  clienteSelecionado: Cliente | null = null;

  get filtrados(): Cliente[] {
    const termo = this.normalizar(this.busca);
    return this.store.clientes()
      .filter(cliente =>
        [cliente.nome, cliente.telefone, cliente.email, cliente.endereco]
          .some(valor => this.normalizar(valor).includes(termo))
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

  excluir(cliente: Cliente): void {
    if (typeof window === 'undefined') return;
    if (window.confirm('Excluir o cadastro de ' + cliente.nome + '? Esta ação não pode ser desfeita.')) {
      this.store.excluir(cliente.id);
      this.paginaAtual = Math.min(this.pagina, this.totalPaginas);
      this.fecharDetalhes();
    }
  }

  private normalizar(texto: string): string {
    return texto.toLocaleLowerCase('pt-BR').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }
}
