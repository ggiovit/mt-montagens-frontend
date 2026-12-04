
import { Component, ElementRef, ViewChild, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';

import {
  LucideWrench,
  LucideLock,
  LucideMail,
  LucideEye,
  LucideEyeOff,
  LucideArrowRight
} from '@lucide/angular';

@Component({
  selector: 'app-login',
  imports: [
    ReactiveFormsModule,
    LucideWrench,
    LucideLock,
    LucideMail,
    LucideEye,
    LucideEyeOff,
    LucideArrowRight,
  ],
  templateUrl: './login.html',
  styleUrl: './login.css',
}) 

export class Login {
  @ViewChild('recuperacaoDialog') private recuperacaoDialog!: ElementRef<HTMLDialogElement>;
  private fb = inject(FormBuilder);
  private router = inject(Router);

  mostrarSenha = signal(false);
  enviado = signal(false);

  form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    senha: ['', Validators.required],
    lembrar: [false]
  });

  abrirRecuperacao(): void {
    this.recuperacaoDialog.nativeElement.showModal();
  }

  fecharRecuperacao(): void {
    this.recuperacaoDialog.nativeElement.close();
  }

  alternarSenha() {
    this.mostrarSenha.update(valor => !valor);
  }

  entrar() {
    this.enviado.set(true);

    if (this.form.invalid) {
      return;
    }

    // integração com a API de login.
    void this.router.navigate(['/dashboard']);
  }
}
