import { Component, ElementRef, HostListener, ViewChild, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ClientesStore } from '../../pages/clientes/clientes-store.service';
import { ServicosStore } from '../../pages/servicos/servicos-store.service';
import { RecebimentosStore } from '../../pages/recebimentos/recebimentos-store.service';
import { BuscaGlobalService } from '../../services/busca-global.service';
import { ConfiguracoesStore } from '../../pages/configuracoes/configuracoes-store.service';
import { NotificacoesService } from '../../services/notificacoes.service';
import { Router } from '@angular/router';

import {
  LucideBell,
  LucideUserRound,
  LucideChevronDown,
  LucideLogOut,
  LucideSearch
} from '@lucide/angular';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [FormsModule, LucideBell, LucideUserRound, LucideChevronDown, LucideLogOut, LucideSearch],
  templateUrl: './header.html',
  styleUrl: './header.css'
})
export class Header {


  @ViewChild('logoutDialog') private logoutDialog!: ElementRef<HTMLDialogElement>;

  readonly paginas = [
    { nome: 'Dashboard', rota: '/dashboard', termos: ['dashboard', 'inicio', 'painel'] },
    { nome: 'Clientes', rota: '/clientes', termos: ['clientes', 'cliente'] },
    { nome: 'Serviços', rota: '/servicos', termos: ['serviços', 'servicos', 'serviço', 'servico'] },
    { nome: 'Agenda', rota: '/agenda', termos: ['agenda', 'agendamento', 'agendamentos', 'calendario', 'calendário'] },
    { nome: 'Recebimentos', rota: '/recebimentos', termos: ['recebimentos', 'recebimento', 'pagamento', 'pagamentos'] },
    { nome: 'Configurações', rota: '/configuracoes', termos: ['configurações', 'configuracoes', 'configuração', 'configuracao'] }
  ];

  get paginasEncontradas() {
    return this.paginas.filter(pagina => this.buscaGlobal.corresponde(pagina.termos));
  }

  menuAberto = false;
  resultadosAbertos = false;
  notificacoesAbertas = false;
  readonly buscaGlobal = inject(BuscaGlobalService);
  readonly configuracoesStore = inject(ConfiguracoesStore);
  readonly notificacoes = inject(NotificacoesService);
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

  get agendamentosEncontrados() {
    return this.servicosStore.servicos()
      .filter(servico => {
        const cliente = this.clientesStore.encontrar(servico.clienteId);
        const data = servico.dataInicio.slice(0, 10);
        const [ano, mes, dia] = data.split('-');
        const dataLocal = ano && mes && dia ? dia + '/' + mes + '/' + ano : data;
        return this.buscaGlobal.corresponde([
          cliente?.nome ?? '', servico.titulo, data, dataLocal,
          'agendamento', 'agenda'
        ]);
      })
      .slice(0, 4);
  }

  alternarNotificacoes(): void {
    this.notificacoes.atualizarData();
    this.notificacoesAbertas = !this.notificacoesAbertas;
    this.menuAberto = false;
    this.resultadosAbertos = false;
  }

  fecharNotificacoes(): void {
    this.notificacoesAbertas = false;
  }

  abrirNotificacao(rota: string): void {
    this.notificacoesAbertas = false;
    void this.router.navigateByUrl(rota);
  }

  irParaAgendamento(data: string): void {
    this.resultadosAbertos = false;
    void this.router.navigate(['/agenda'], { queryParams: { data: data.slice(0, 10) } });
  }

  alterarPesquisa(termo: string): void {
    this.buscaGlobal.definir(termo);
    this.resultadosAbertos = !!termo.trim();
  }

  irParaResultados(destino: string): void {
    this.resultadosAbertos = false;
    void this.router.navigate([destino]);
  }

  buscarComEnter(): void {
    if (this.paginasEncontradas.length) this.irParaResultados(this.paginasEncontradas[0].rota);
    else if (this.clientesEncontrados.length) this.irParaResultados('/clientes');
    else if (this.servicosEncontrados.length) this.irParaResultados('/servicos');
    else if (this.recebimentosEncontrados.length) this.irParaResultados('/recebimentos');
    else if (this.agendamentosEncontrados.length) this.irParaAgendamento(this.agendamentosEncontrados[0].dataInicio);
    else this.resultadosAbertos = false;
  }

  @HostListener('document:click', ['$event'])
  aoClicarFora(event: MouseEvent): void {
    if (event.target instanceof Node && !this.elemento.nativeElement.contains(event.target)) {
      this.resultadosAbertos = false;
      this.notificacoesAbertas = false;
      this.menuAberto = false;
    }
  }


  constructor(private router: Router) {}

  alternarMenu(): void {
    this.menuAberto = !this.menuAberto;
    this.notificacoesAbertas = false;
  }

  fecharMenu(): void {
    this.menuAberto = false;
  }

  solicitarSaida(): void {
    this.menuAberto = false;
    this.resultadosAbertos = false;
    this.notificacoesAbertas = false;
    this.logoutDialog.nativeElement.showModal();
  }

  cancelarSaida(): void {
    this.logoutDialog.nativeElement.close();
  }

  confirmarSaida(): void {
    this.logoutDialog.nativeElement.close();

    // Encerramento demonstrativo no frontend. A API de autenticação
    // precisará invalidar a sessão real quando estiver integrada.
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem('token');
      window.sessionStorage.removeItem('token');
    }
    this.buscaGlobal.definir('');
    void this.router.navigate(['/login']);
  }
}