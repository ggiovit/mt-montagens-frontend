import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { Cliente, ClienteService } from '../../../services/cliente.service';
import { Servico, ServicoService } from '../../../services/servico.service';
import { DadosRecebimento, StatusRecebimento } from '../recebimentos-store.service';

@Component({
  selector: 'app-novo-recebimento',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './novo-recebimento.html',
  styleUrl: './novo-recebimento.css'
})
export class NovoRecebimento implements OnInit {
  readonly servicoService = inject(ServicoService);
  private readonly clienteService = inject(ClienteService);
  readonly servicos = signal<Servico[]>([]);
  readonly clientes = signal<Cliente[]>([]);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly statusOptions: { valor: StatusRecebimento; nome: string }[] = [
    { valor: 'concluido', nome: 'Concluído (valor recebido)' },
    { valor: 'pendente', nome: 'Pendente (a receber)' }
  ];

  idEdicao: string | null = null;
  readonly carregando = signal(false);
  readonly erro = signal('');
  dados: DadosRecebimento = {
    servicoId: '',
    data: new Date().toLocaleDateString('en-CA'),
    valor: 0,
    status: 'pendente',
    observacoes: ''
  };

  get editando(): boolean { return !!this.idEdicao; }

  clienteDoServico(id: string): string {
    const servico = this.servicos().find(item => item.id === id);
    if (!servico?.clienteId) return 'Cliente não informado';
    return this.clientes().find(cliente => cliente.id === String(servico.clienteId))?.nome ?? 'Cliente não encontrado';
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    this.carregando.set(true);
    forkJoin({ servicos: this.servicoService.listar(), clientes: this.clienteService.listar() }).subscribe({
      next: resposta => {
        this.servicos.set(resposta.servicos.data ?? []);
        this.clientes.set(resposta.clientes.data ?? []);
        this.carregando.set(false);
        if (!id) return;
        const existente = this.servicos().find(servico => servico.id === id);
        if (!existente) { void this.router.navigate(['/recebimentos']); return; }
        this.idEdicao = id;
        this.dados = {
          servicoId: existente.id,
          data: existente.dataInicio.slice(0, 10),
          valor: existente.valor ?? 0,
          status: existente.status === 'concluido' ? 'concluido' : 'pendente',
          observacoes: existente.descricao
        };
      },
      error: () => { this.carregando.set(false); this.erro.set('Não foi possível carregar os serviços.'); }
    });
  }

  salvar(form: NgForm): void {
    if (form.invalid || !Number.isFinite(this.dados.valor) || this.dados.valor <= 0 ||
        !this.servicos().some(servico => servico.id === this.dados.servicoId)) {
      form.control.markAllAsTouched();
      return;
    }
    const servico = this.servicos().find(item => item.id === this.dados.servicoId);
    if (!servico) return;
    if (!this.idEdicao) { void this.router.navigate(['/servicos/novo']); return; }
    const dataInicio = `${this.dados.data}T${servico.dataInicio.includes('T') ? servico.dataInicio.split('T')[1].slice(0, 5) : '08:00'}`;
    const mudouData = dataInicio.slice(0, 16) !== servico.dataInicio.slice(0, 16);
    const mudouStatus = this.dados.status === 'concluido' && servico.status !== 'concluido';

    forkJoin({
      dados: this.servicoService.atualizar(servico.id, { valor: Number(this.dados.valor) }),
      reagendamento: mudouData
        ? this.servicoService.reagendar(servico.id, { dataInicio, dataFim: servico.dataFim ?? '' })
        : of(null),
      status: mudouStatus
        ? this.servicoService.alterarStatus(servico.id, 'concluido')
        : of(null)
    }).subscribe({
      next: () => void this.router.navigate(['/recebimentos']),
      error: () => form.control.setErrors({ api: true })
    });
  }
}
