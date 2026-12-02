import { Component } from '@angular/core';
import { Router } from '@angular/router';

import {
  LucideAngularModule,
  Bell,
  UserRound,
  ChevronDown,
  LogOut,
  Search
} from 'lucide-angular';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [LucideAngularModule],
  templateUrl: './header.html',
  styleUrl: './header.css'
})
export class Header {

  readonly bellIcon = Bell;
  readonly userIcon = UserRound;
  readonly arrowIcon = ChevronDown;
  readonly logoutIcon = LogOut;
  readonly searchIcon = Search;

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