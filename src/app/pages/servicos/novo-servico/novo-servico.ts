import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { of, switchMap } from 'rxjs';
import { Cliente, ClienteService } from '../../../services/cliente.service';
import { CriarServicoRequest, ServicoService, StatusServico } from '../../../services/servico.service';

@Component({
  selector: 'app-novo-servico',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './novo-servico.html',
  styleUrl: './novo-servico.css'
})
export class NovoServico implements OnInit {
  readonly clienteService = inject(ClienteService);
  readonly servicoService = inject(ServicoService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  idEdicao: string | null = null;
  private dataInicioOriginal = '';
  private dataFimOriginal = '';
  private statusOriginal: StatusServico = 'agendado';
  erroDatas = false;
  clientes = signal<Cliente[]>([]);
  carregando = signal(false);
  salvando = signal(false);
  erro = signal('');
  servico: CriarServicoRequest & { status: StatusServico } = {
    clienteId: '', titulo: '', descricao: '', dataInicio: '', dataFim: '', status: 'agendado', valor: 0
  };
  readonly statusOptions: { value: StatusServico; label: string }[] = [
    { value: 'agendado', label: 'Agendado' },
    { value: 'em_andamento', label: 'Em andamento' },
    { value: 'concluido', label: 'Concluído' },
    { value: 'cancelado', label: 'Cancelado' }
  ];

  get editando(): boolean { return this.idEdicao !== null; }

  ngOnInit(): void {
    this.clienteService.listar().subscribe({ next: resposta => this.clientes.set(resposta.data ?? []) });
    this.idEdicao = this.route.snapshot.paramMap.get('id');
    this.route.queryParamMap.subscribe(params => {
      const dataPreSelecionada = params.get('data');
      if (!this.idEdicao && dataPreSelecionada && /^\d{4}-\d{2}-\d{2}$/.test(dataPreSelecionada)) {
        this.servico.dataInicio = `${dataPreSelecionada}T08:00`;
      }
    });
    if (this.idEdicao) {
      this.carregando.set(true);
      this.servicoService.buscarPorId(this.idEdicao).subscribe({
        next: resposta => {
          const atual = resposta.data;
          this.servico = {
            clienteId: atual.clienteId ?? '',
            titulo: atual.titulo,
            descricao: atual.descricao,
            dataInicio: this.formatarParaCampoData(atual.dataInicio),
            dataFim: this.formatarParaCampoData(atual.dataFim),
            status: atual.status,
            valor: atual.valor ?? 0
          };
          this.dataInicioOriginal = this.servico.dataInicio;
          this.dataFimOriginal = this.servico.dataFim ?? '';
          this.statusOriginal = atual.status;
          this.carregando.set(false);
        },
        error: () => { this.carregando.set(false); void this.router.navigate(['/servicos']); }
      });
    }
  }

  salvar(form: NgForm): void {
    this.erroDatas = !!(this.servico.dataFim && this.servico.dataFim < this.servico.dataInicio);
    if (form.invalid || this.erroDatas || !Number.isFinite(this.servico.valor ?? NaN) || (this.servico.valor ?? -1) < 0) {
      form.control.markAllAsTouched();
      return;
    }
    this.salvando.set(true);
    this.erro.set('');
    const id = this.idEdicao;
    const dados: CriarServicoRequest = {
      clienteId: this.servico.clienteId,
      titulo: this.servico.titulo,
      descricao: this.servico.descricao,
      dataInicio: this.servico.dataInicio,
      dataFim: this.servico.dataFim || undefined,
      valor: Number(this.servico.valor)
    };
    const alterouDatas = id !== null && (
      this.servico.dataInicio !== this.dataInicioOriginal ||
      (this.servico.dataFim ?? '') !== this.dataFimOriginal
    );
    const alterouStatus = id !== null && this.servico.status !== this.statusOriginal;
    const requisicao$ = id
      ? this.servicoService.atualizar(id, dados)
      : this.servicoService.criar(dados);
    requisicao$.pipe(
      // A API não atualiza datas pelo PUT: o reagendamento exige PATCH próprio.
      switchMap(resposta => id && alterouDatas
        ? this.servicoService.reagendar(id, {
            dataInicio: this.servico.dataInicio,
            dataFim: this.servico.dataFim || ''
          })
        : of(resposta)),
      switchMap(resposta => id && alterouStatus
        ? this.servicoService.alterarStatus(id, this.servico.status)
        : of(resposta))
    ).subscribe({
      next: () => { this.salvando.set(false); void this.router.navigate(['/servicos']); },
      error: () => { this.salvando.set(false); this.erro.set('Não foi possível salvar o serviço.'); }
    });
  }

  private formatarParaCampoData(data?: string): string {
    if (!data) return '';
    const valor = new Date(data);
    if (Number.isNaN(valor.getTime())) return data.slice(0, 16);

    const doisDigitos = (numero: number): string => String(numero).padStart(2, '0');
    return `${valor.getFullYear()}-${doisDigitos(valor.getMonth() + 1)}-${doisDigitos(valor.getDate())}T${doisDigitos(valor.getHours())}:${doisDigitos(valor.getMinutes())}`;
  }
}
