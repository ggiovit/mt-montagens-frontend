import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ClienteService, CriarClienteRequest } from '../../../services/cliente.service';

@Component({
  selector: 'app-novo-cliente',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './novo-cliente.html',
  styleUrl: './novo-cliente.css'
})
export class NovoCliente implements OnInit {
  private readonly clienteService = inject(ClienteService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  idEdicao: string | null = null;
  cliente: CriarClienteRequest = { nome: '', telefone: '', endereco: '' };
  readonly carregando = signal(false);
  readonly salvando = signal(false);
  readonly erro = signal('');

  get editando(): boolean {
    return this.idEdicao !== null;
  }

  ngOnInit(): void {
    this.idEdicao = this.route.snapshot.paramMap.get('id');
    if (this.idEdicao) {
      this.carregando.set(true);
      this.clienteService.buscarPorId(this.idEdicao).subscribe({
        next: resposta => {
          const existente = resposta.data;
          this.cliente = {
            nome: existente.nome,
            telefone: existente.telefone,
            endereco: existente.endereco ?? ''
          };
          this.carregando.set(false);
        },
        error: () => {
          this.carregando.set(false);
          void this.router.navigate(['/clientes']);
        }
      });
    }
  }

  salvar(form: NgForm): void {
    if (form.invalid || this.salvando()) {
      form.control.markAllAsTouched();
      return;
    }

    const dados: CriarClienteRequest = {
      nome: this.cliente.nome.trim(),
      telefone: this.cliente.telefone.trim(),
      endereco: this.cliente.endereco.trim()
    };

    this.salvando.set(true);
    this.erro.set('');

    const requisicao$ = this.idEdicao
      ? this.clienteService.atualizar(this.idEdicao, dados)
      : this.clienteService.criar(dados);

    requisicao$.subscribe({
      next: () => {
        this.salvando.set(false);
        void this.router.navigate(['/clientes']);
      },
      error: () => {
        this.salvando.set(false);
        this.erro.set('Não foi possível salvar o cliente. Tente novamente.');
      }
    });
  }
}
