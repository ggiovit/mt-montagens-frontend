import { Component, ElementRef, HostListener, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ClientesStore } from '../../pages/clientes/clientes-store.service';
import { ServicosStore } from '../../pages/servicos/servicos-store.service';
import { RecebimentosStore } from '../../pages/recebimentos/recebimentos-store.service';
import { BuscaGlobalService } from '../../services/busca-global.service';
import { Router } from '@angular/router';

import {
  LucideAngularModule,
  Bell,
  UserRound,
  ChevronDown,
  LogOut,
  Search
} from 'lucide-angular';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [LucideAngularModule, FormsModule],
  templateUrl: './header.html',
  styleUrl: './header.css'
})
export class Header {

  readonly bellIcon = Bell;
  readonly userIcon = UserRound;
  readonly arrowIcon = ChevronDown;
  readonly logoutIcon = LogOut;
  readonly searchIcon = Search;

  menuAberto = false;
  resultadosAbertos = false;
  readonly buscaGlobal = inject(BuscaGlobalService);
  readonly clientesStore = inject(ClientesStore);
  private readonly servicosStore = inject(ServicosStore);
  private readonly recebimentosStore = inject(RecebimentosStore);
  private readonly elemento = inject(ElementRef<HTMLElement>);

  get clientesEncontrados() {
    return this.clientesStore.clientes()
      .filter(cliente => this.buscaGlobal.corresponde(
        [cliente.nome, cliente.telefone, cliente.email, cliente.endereco]))
      .slice(0, 4);
  }

  get servicosEncontrados() {
    return this.servicosStore.servicos()
      .filter(servico => {
        const nomeCliente = this.clientesStore.encontrar(servico.clienteId)?.nome ?? '';
        return this.buscaGlobal.corresponde([servico.titulo, servico.descricao, nomeCliente]);
      })
      .slice(0, 4);
  }

  get recebimentosEncontrados() {
    return this.recebimentosStore.recebimentos()
      .filter(recebimento => {
        const servico = this.servicosStore.encontrar(recebimento.servicoId);
        const cliente = servico ? this.clientesStore.encontrar(servico.clienteId) : undefined;
        const formaPagamento: Record<string, string> = {
          pix: 'PIX', credito: 'Cartão de crédito', debito: 'Cartão de débito',
          boleto: 'Boleto', dinheiro: 'Dinheiro', transferencia: 'Transferência'
        };
        const status = recebimento.status === 'concluido' ? 'Concluído' : 'Pendente';
        const valor = recebimento.valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
        const [ano, mes, dia] = recebimento.data.split('-');
        const dataFormatada = ano && mes && dia ? dia + '/' + mes + '/' + ano : recebimento.data;
        return this.buscaGlobal.corresponde([
          cliente?.nome ?? '', servico?.titulo ?? '', formaPagamento[recebimento.formaPagamento] ?? '',
          status, valor, recebimento.data, dataFormatada, recebimento.observacoes
        ]);
      })
      .slice(0, 4);
  }

  alterarPesquisa(termo: string): void {
    this.buscaGlobal.definir(termo);
    this.resultadosAbertos = !!termo.trim();
  }

  irParaResultados(destino: '/clientes' | '/servicos' | '/recebimentos'): void {
    this.resultadosAbertos = false;
    void this.router.navigate([destino]);
  }

  buscarComEnter(): void {
    if (this.clientesEncontrados.length) this.irParaResultados('/clientes');
    else if (this.servicosEncontrados.length) this.irParaResultados('/servicos');
    else if (this.recebimentosEncontrados.length) this.irParaResultados('/recebimentos');
    else this.resultadosAbertos = false;
  }

  @HostListener('document:click', ['$event'])
  aoClicarFora(event: MouseEvent): void {
    if (event.target instanceof Node && !this.elemento.nativeElement.contains(event.target)) {
      this.resultadosAbertos = false;
    }
  }


  constructor(private router: Router) {}

  alternarMenu(): void {
    this.menuAberto = !this.menuAberto;
  }

  fecharMenu(): void {
    this.menuAberto = false;
  }

  sair(): void {
    localStorage.removeItem('token');
    sessionStorage.removeItem('token');

    this.menuAberto = false;
    this.router.navigate(['/login']);
  }
}