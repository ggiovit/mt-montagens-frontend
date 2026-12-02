import { Component } from '@angular/core';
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
  imports: [
    LucideBell,
    LucideUserRound,
    LucideChevronDown,
    LucideLogOut,
    LucideSearch
  ],
  templateUrl: './header.html',
  styleUrl: './header.css'
})
export class Header {

  menuAberto = false;

  constructor(private router: Router) {}

  alternarMenu(): void {
    this.menuAberto = !this.menuAberto;
  }

  fecharMenu(): void {
    this.menuAberto = false;
  }

  sair(): void {
    localStorage.removeItem('token');
    sessionStorage.removeItem('token');

    this.menuAberto = false;
    this.router.navigate(['/login']);
  }
}