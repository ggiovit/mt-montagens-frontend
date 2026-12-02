
import { Routes } from '@angular/router';

import { Login } from './pages/login/login';
import { Agenda } from './pages/agenda/agenda';
import { Servicos } from './pages/servicos/servicos';
import { NovoServico } from './pages/servicos/novo-servico/novo-servico';

export const routes: Routes = [

  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },

  {
    path: 'login',
    component: Login
  },

  {
    path: 'agenda',
    component: Agenda
  },

  {
    path: 'servicos',
    component: Servicos
  },

  {
    path: 'servicos/novo',
    component: NovoServico
  }

];
