import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

import {
  LucideDynamicIcon,
  LucideHouse,
  LucideUsers,
  LucideWrench,
  LucideCalendarDays,
  LucideCoins,
  LucideSettings,
  LucideHammer,
} from '@lucide/angular';

@Component({
  selector: 'app-sidebar',
  imports: [RouterLink, RouterLinkActive, LucideDynamicIcon],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.css',
})
export class Sidebar {
  readonly logoIcon = LucideHammer;

  readonly menuItems = [
    { label: 'Dashboard', route: '/dashboard', icon: LucideHouse },
    { label: 'Clientes', route: '/clientes', icon: LucideUsers },
    { label: 'Serviços', route: '/servicos', icon: LucideWrench },
    { label: 'Agenda', route: '/agenda', icon: LucideCalendarDays },
    { label: 'Recebimentos', route: '/recebimentos', icon: LucideCoins },
    { label: 'Configurações', route: '/configuracoes', icon: LucideSettings },
  ];
}