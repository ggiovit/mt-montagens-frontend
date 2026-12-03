import { Component, OnInit, inject } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ClientesStore } from '../../clientes/clientes-store.service';
import { DadosServico, ServicosStore, StatusServico } from '../servicos-store.service';

@Component({
  selector: 'app-novo-servico',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './novo-servico.html',
  styleUrl: './novo-servico.css'
})
export class NovoServico implements OnInit {
  readonly clientes = inject(ClientesStore);
  readonly store = inject(ServicosStore);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  idEdicao: string | null = null;
  erroDatas = false;
  servico: DadosServico = {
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
    this.idEdicao = this.route.snapshot.paramMap.get('id');
    if (this.idEdicao) {
      const atual = this.store.encontrar(this.idEdicao);
      if (!atual) { void this.router.navigate(['/servicos']); return; }
      this.servico = {
        clienteId: atual.clienteId, titulo: atual.titulo, descricao: atual.descricao,
        dataInicio: atual.dataInicio, dataFim: atual.dataFim, status: atual.status, valor: atual.valor
      };
    }
  }

  salvar(form: NgForm): void {
    this.erroDatas = !!(this.servico.dataFim && this.servico.dataFim < this.servico.dataInicio);
    if (form.invalid || this.erroDatas || !Number.isFinite(this.servico.valor) || this.servico.valor < 0) {
      form.control.markAllAsTouched();
      return;
    }
    this.store.salvar(this.servico, this.idEdicao ?? undefined);
    void this.router.navigate(['/servicos']);
  }
}
