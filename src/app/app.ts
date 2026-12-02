
import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';

import {
  NavigationEnd,
  Router,
  RouterOutlet,
  RouterLink,
  RouterLinkActive
} from '@angular/router';

import { filter, map } from 'rxjs';

@Component({
  selector: 'app-root',
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive
  ],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {

  private router = inject(Router);

  links = [
    { label: 'Agenda', path: '/agenda' },
    { label: 'Serviços', path: '/servicos' }
  ];

  private urlAtual = toSignal(
    this.router.events.pipe(
      filter((evento): evento is NavigationEnd =>
        evento instanceof NavigationEnd
      ),
      map(evento => evento.urlAfterRedirects)
    ),
    { initialValue: this.router.url }
  );

  comMenu = computed(() =>
    !this.urlAtual().startsWith('/login')
  );

}
