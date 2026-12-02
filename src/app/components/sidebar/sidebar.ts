import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

import {
  LucideAngularModule,
  House,
  Users,
  Wrench,
  CalendarDays,
  Coins,
  Settings,
  Hammer
} from 'lucide-angular';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [
    RouterLink,
    RouterLinkActive,
    LucideAngularModule
  ],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.css'
})
export class Sidebar {

  readonly logoIcon = Hammer;

  readonly menuItems = [
    {
      label: 'Dashboard',
      route: '/dashboard',
      icon: House
    },
    {
      label: 'Clientes',
      route: '/clientes',
      icon: Users
    },
    {
      label: 'Serviços',
      route: '/servicos',
      icon: Wrench
    },
    {
      label: 'Agenda',
      route: '/agenda',
      icon: CalendarDays
    },
    {
      label: 'Recebimentos',
      route: '/recebimentos',
      icon: Coins
    },
    {
      label: 'Configurações',
      route: '/configuracoes',
      icon: Settings
    }
  ];
}