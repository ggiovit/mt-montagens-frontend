
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';

import {
  LucideWrench,
  LucideLock,
  LucideUserRound,
  LucideEye,
  LucideEyeOff,
  LucideArrowRight
} from '@lucide/angular';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  imports: [
    ReactiveFormsModule,
    LucideWrench,
    LucideLock,
    LucideUserRound,
    LucideEye,
    LucideEyeOff,
    LucideArrowRight,
  ],
  templateUrl: './login.html',
  styleUrl: './login.css',
}) 

export class Login {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private readonly authService = inject(AuthService);

  mostrarSenha = signal(false);
  enviado = signal(false);
  carregando = signal(false);
  erro = signal('');

  form = this.fb.nonNullable.group({
    username: ['', Validators.required],
    senha: ['', Validators.required],
    lembrar: [false]
  });

  constructor() {
    const lembrar = localStorage.getItem('lembrar-login') === 'true';
    const username = localStorage.getItem('login-username') ?? '';
    this.form.patchValue({ lembrar, username });
  }

  alternarSenha() {
    this.mostrarSenha.update(valor => !valor);
  }

  entrar() {
    this.enviado.set(true);

    if (this.form.invalid) {
      return;
    }
    this.carregando.set(true);
    this.erro.set('');
    const { username, senha, lembrar } = this.form.getRawValue();
    if (lembrar) {
      localStorage.setItem('lembrar-login', 'true');
      localStorage.setItem('login-username', username);
    } else {
      localStorage.removeItem('lembrar-login');
      localStorage.removeItem('login-username');
    }
    this.authService.login({ username, password: senha }).subscribe({
      next: () => { this.carregando.set(false); void this.router.navigate(['/dashboard']); },
      error: () => { this.carregando.set(false); this.erro.set('Usuário ou senha inválidos.'); }
    });
  }
}
