import { Component, OnInit, inject } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ClientesStore, DadosCliente } from '../clientes-store.service';

@Component({
  selector: 'app-novo-cliente',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './novo-cliente.html',
  styleUrl: './novo-cliente.css'
})
export class NovoCliente implements OnInit {
  private readonly store = inject(ClientesStore);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  idEdicao: string | null = null;
  cliente: DadosCliente = { nome: '', telefone: '', email: '', endereco: '' };

  get editando(): boolean {
    return this.idEdicao !== null;
  }

  ngOnInit(): void {
    this.idEdicao = this.route.snapshot.paramMap.get('id');
    if (this.idEdicao) {
      const existente = this.store.encontrar(this.idEdicao);
      if (!existente) {
        void this.router.navigate(['/clientes']);
        return;
      }
      this.cliente = {
        nome: existente.nome,
        telefone: existente.telefone,
        email: existente.email,
        endereco: existente.endereco
      };
    }
  }

  salvar(form: NgForm): void {
    if (form.invalid) {
      form.control.markAllAsTouched();
      return;
    }
    this.store.salvar(this.cliente, this.idEdicao ?? undefined);
    void this.router.navigate(['/clientes']);
  }
}
