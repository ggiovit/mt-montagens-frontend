import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CurrencyPipe, DatePipe } from '@angular/common';


// Estrutura dos números do resumo
interface ResumoDashboard {
  clientes: number | null;
  servicos: number | null;
  agendamentosSemana: number | null;
  recebimentosMes: number | null;
}

// Estrutura de cada agendamento
interface Agendamento {
  id: string;
  data: string;
  servico: string;
  cliente: string;
  horario: string;
  status: string;
}

// Estrutura de cada atividade
interface Atividade {
  id: string;
  tipo: string;
  titulo: string;
  descricao: string;
  data: string;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    RouterLink,
    CurrencyPipe,
    DatePipe
  ],
templateUrl: './dashboard.html',
styleUrls: ['./dashboard.css']
})
export class Dashboard {

  // Informações que serão preenchidas futuramente
  resumo: ResumoDashboard = {
    clientes: null,
    servicos: null,
    agendamentosSemana: null,
    recebimentosMes: null
  };

  // Listas que receberão os registros do banco
  agendamentos: Agendamento[] = [];

  atividades: Atividade[] = [];

}
