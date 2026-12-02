
import { Routes } from '@angular/router';

import { Login } from './pages/login/login';
import { Dashboard } from './pages/dashboard/dashboard';
import { Agenda } from './pages/agenda/agenda';
import { Servicos } from './pages/servicos/servicos';
import { NovoServico } from './pages/servicos/novo-servico/novo-servico';

export const routes: Routes = [

  // Página inicial: redireciona para o login
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },

  // Login
  {
    path: 'login',
    component: Login
  },

  // Dashboard
  {
    path: 'dashboard',
    component: Dashboard
  },

  // Agenda
  {
    path: 'agenda',
    component: Agenda
  },

  // Serviços
  {
    path: 'servicos',
    component: Servicos
  },

  // Cadastro de um novo serviço
  {
    path: 'servicos/novo',
    component: NovoServico
  },

  // Qualquer rota não encontrada volta para o login
  {
    path: '**',
    redirectTo: 'login'
  }

];
