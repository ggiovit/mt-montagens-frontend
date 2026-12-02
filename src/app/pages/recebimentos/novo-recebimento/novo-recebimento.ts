import { Component, OnInit, inject } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ClientesStore } from '../../clientes/clientes-store.service';
import { ServicosStore } from '../../servicos/servicos-store.service';
import { DadosRecebimento, FormaPagamento, RecebimentosStore, StatusRecebimento } from '../recebimentos-store.service';

@Component({
  selector: 'app-novo-recebimento',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './novo-recebimento.html',
  styleUrl: './novo-recebimento.css'
})
export class NovoRecebimento implements OnInit {
  readonly store = inject(RecebimentosStore);
  readonly servicos = inject(ServicosStore);
  private readonly clientes = inject(ClientesStore);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly formas: { valor: FormaPagamento; nome: string }[] = [
    { valor: 'pix', nome: 'PIX' },
    { valor: 'credito', nome: 'Cartão de crédito' },
    { valor: 'debito', nome: 'Cartão de débito' },
    { valor: 'boleto', nome: 'Boleto' },
    { valor: 'dinheiro', nome: 'Dinheiro' },
    { valor: 'transferencia', nome: 'Transferência' }
  ];
  readonly statusOptions: { valor: StatusRecebimento; nome: string }[] = [
    { valor: 'concluido', nome: 'Concluído (valor recebido)' },
    { valor: 'pendente', nome: 'Pendente (a receber)' }
  ];

  idEdicao: string | null = null;
  dados: DadosRecebimento = {
    servicoId: '',
    data: new Date().toLocaleDateString('en-CA'),
    formaPagamento: 'pix',
    valor: 0,
    status: 'pendente',
    observacoes: ''
  };

  get editando(): boolean { return !!this.idEdicao; }

  clienteDoServico(id: string): string {
    const servico = this.servicos.encontrar(id);
    return servico ? this.clientes.encontrar(servico.clienteId)?.nome ?? 'Cliente não encontrado' : 'Cliente não encontrado';
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) return;
    const existente = this.store.encontrar(id);
    if (!existente) { void this.router.navigate(['/recebimentos']); return; }
    this.idEdicao = id;
    this.dados = {
      servicoId: existente.servicoId,
      data: existente.data,
      formaPagamento: existente.formaPagamento,
      valor: existente.valor,
      status: existente.status,
      observacoes: existente.observacoes
    };
  }

  salvar(form: NgForm): void {
    if (form.invalid || !Number.isFinite(this.dados.valor) || this.dados.valor <= 0 ||
        !this.servicos.encontrar(this.dados.servicoId)) {
      form.control.markAllAsTouched();
      return;
    }
    this.store.salvar(this.dados, this.idEdicao ?? undefined);
    void this.router.navigate(['/recebimentos']);
  }
}
