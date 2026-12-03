import { Component, inject } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { ConfiguracoesStore, DadosContaDemo, DadosEmpresaDemo } from './configuracoes-store.service';

@Component({
  selector: 'app-configuracoes',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './configuracoes.html',
  styleUrl: './configuracoes.css'
})
export class Configuracoes {
  readonly store = inject(ConfiguracoesStore);

  conta: DadosContaDemo = { ...this.store.conta() };
  empresa: DadosEmpresaDemo = { ...this.store.empresa() };
  mensagemConta = '';
  mensagemEmpresa = '';

  salvarConta(formulario: NgForm): void {
    this.mensagemConta = '';
    if (formulario.invalid) {
      formulario.control.markAllAsTouched();
      return;
    }
    this.store.salvarConta(this.conta);
    this.mensagemConta = 'Dados demonstrativos atualizados neste navegador. O login real não foi alterado.';
  }

  salvarEmpresa(formulario: NgForm): void {
    this.mensagemEmpresa = '';
    if (formulario.invalid) {
      formulario.control.markAllAsTouched();
      return;
    }
    this.store.salvarEmpresa(this.empresa);
    this.mensagemEmpresa = 'Dados demonstrativos da empresa atualizados neste navegador.';
  }
}
