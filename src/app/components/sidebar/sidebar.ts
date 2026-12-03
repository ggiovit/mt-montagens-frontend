import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import {
  LucideHammer, LucideHouse, LucideUsers, LucideWrench,
  LucideCalendarDays, LucideCoins, LucideSettings
} from '@lucide/angular';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [
    RouterLink, RouterLinkActive, LucideHammer, LucideHouse, LucideUsers,
    LucideWrench, LucideCalendarDays, LucideCoins, LucideSettings
  ],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.css'
})
export class Sidebar {
  readonly menuItems = [
    { label: 'Dashboard', route: '/dashboard' },
    { label: 'Clientes', route: '/clientes' },
    { label: 'Serviços', route: '/servicos' },
    { label: 'Agenda', route: '/agenda' },
    { label: 'Recebimentos', route: '/recebimentos' },
    { label: 'Configurações', route: '/configuracoes' }
  ];
}
