import { Routes } from '@angular/router';
import { Layout } from './components/layout/layout';
import { Dashboard } from './pages/dashboard/dashboard';
import { Clientes } from './pages/clientes/clientes';
import { NovoCliente } from './pages/clientes/novo-cliente/novo-cliente';
import { Servicos } from './pages/servicos/servicos';
import { NovoServico } from './pages/servicos/novo-servico/novo-servico';
import { Agenda } from './pages/agenda/agenda';
import { Recebimentos } from './pages/recebimentos/recebimentos';
import { NovoRecebimento } from './pages/recebimentos/novo-recebimento/novo-recebimento';
import { Configuracoes } from './pages/configuracoes/configuracoes';
import { Login } from './pages/login/login';
import { authGuard, guestGuard } from './services/auth.guard';

export const routes: Routes = [
  { path: 'login', component: Login, canActivate: [guestGuard] },
  {
    path: '', component: Layout, canActivate: [authGuard], children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: Dashboard },
      { path: 'clientes', component: Clientes },
      { path: 'clientes/novo', component: NovoCliente },
      { path: 'clientes/:id/editar', component: NovoCliente },
      { path: 'servicos', component: Servicos },
      { path: 'servicos/novo', component: NovoServico },
      { path: 'servicos/:id/editar', component: NovoServico },
      { path: 'agenda', component: Agenda },
      { path: 'recebimentos', component: Recebimentos },
      { path: 'recebimentos/novo', component: NovoRecebimento },
      { path: 'recebimentos/:id/detalhes', component: Recebimentos },
      { path: 'recebimentos/:id/editar', component: NovoRecebimento },
      { path: 'configuracoes', component: Configuracoes }
    ]
  },
  { path: '**', redirectTo: 'dashboard' }
];
