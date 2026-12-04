import { Injectable, inject } from '@angular/core';
import { forkJoin, map, Observable } from 'rxjs';
import { Cliente, ClienteService } from './cliente.service';
import { Servico, ServicoService } from './servico.service';

export interface DashboardData {
  clientes: Cliente[];
  servicos: Servico[];
}

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private readonly clienteService = inject(ClienteService);
  private readonly servicoService = inject(ServicoService);

  carregar(): Observable<DashboardData> {
    return forkJoin({
      clientes: this.clienteService.listar(),
      servicos: this.servicoService.listar()
    }).pipe(map(resposta => ({ clientes: resposta.clientes.data ?? [], servicos: resposta.servicos.data ?? [] })));
  }
}
