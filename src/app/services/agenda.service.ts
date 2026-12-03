import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { StatusDiaTrabalho, StatusServico } from './servico.service';

/* ---------- Tipos ---------- */

export type VisaoAgenda = 'dia' | 'semana' | 'mes';

export interface ClienteAgenda {
  id: string;
  nome: string;
  telefone: string;
}

export interface FuncionarioAgenda {
  id: string;
  nome: string;
  telefone: string;
}

export interface Compromisso {
  /** Use como id/key único do evento no calendário. */
  eventoId: string;
  servicoId: string;
  diaId: string;
  /** Início do evento (start). */
  data: string;
  dataFim: string | null;
  titulo: string;
  descricao: string;
  tipoMovel?: string;
  endereco?: string;
  statusServico: StatusServico;
  statusDia: StatusDiaTrabalho | null;
  observacaoDia?: string;
  valor?: number;
  cliente: ClienteAgenda | null;
  equipe: FuncionarioAgenda[];
}

type CompromissoApi = Omit<Compromisso, 'eventoId' | 'servicoId' | 'diaId'> & {
  eventoId?: string | number;
  _id?: string | number;
  servicoId?: string | number;
  servico_id?: string | number;
  diaId?: string | number;
  dia_id?: string | number;
};

export interface PeriodoAgenda {
  inicio: string;
  fim: string;
}

export interface AgendaData {
  visao: VisaoAgenda;
  periodo: PeriodoAgenda;
  total: number;
  compromissos: Compromisso[];
}

export interface ProximosData {
  compromissos: Compromisso[];
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

/* ---------- Filtros ---------- */

/**
 * 5.1 — Use `visao` + `data`, OU `dataDe` + `dataAte` para intervalo livre.
 * Por padrão: visao = 'semana', data = hoje, sem serviços cancelados.
 */
export interface FiltrosAgenda {
  visao?: VisaoAgenda;
  /** Data de referência no formato YYYY-MM-DD. */
  data?: string;
  /** Intervalo livre (ISO 8601). */
  dataDe?: string;
  dataAte?: string;
  status?: StatusServico | StatusDiaTrabalho;
  incluirCancelados?: boolean;
}

/** 5.2 — `limite` padrão 10, máximo 100. */
export interface FiltrosProximos {
  limite?: number;
  /** ISO 8601; padrão: agora. */
  aPartirDe?: string;
}

@Injectable({ providedIn: 'root' })
export class AgendaService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'https://api-pi-10xy.onrender.com/api/agenda';

  /** 5.1 Consultar agenda (dia, semana ou mês) */
  consultar(filtros: FiltrosAgenda = {}): Observable<ApiResponse<AgendaData>> {
    return this.http.get<ApiResponse<AgendaData & { compromissos: CompromissoApi[] }>>(this.baseUrl, {
      params: this.montarParams(filtros),
    }).pipe(map(resposta => ({
      ...resposta,
      data: { ...resposta.data, compromissos: resposta.data.compromissos.map(item => this.normalizarCompromisso(item)) }
    })));
  }

  /** 5.2 Próximos compromissos pendentes, em ordem cronológica */
  proximos(
    filtros: FiltrosProximos = {}
  ): Observable<ApiResponse<ProximosData>> {
    return this.http.get<ApiResponse<{ compromissos: CompromissoApi[] }>>(`${this.baseUrl}/proximos`, {
      params: this.montarParams(filtros),
    }).pipe(map(resposta => ({
      ...resposta,
      data: { compromissos: resposta.data.compromissos.map(item => this.normalizarCompromisso(item)) }
    })));
  }

  /** Envia apenas os parâmetros preenchidos (inclui `false` e `0`). */
  private montarParams(filtros: object): HttpParams {
    let params = new HttpParams();
    for (const [chave, valor] of Object.entries(filtros)) {
      if (valor === undefined || valor === null || valor === '') continue;
      params = params.set(chave, String(valor).trim());
    }
    return params;
  }

  private normalizarCompromisso(item: CompromissoApi): Compromisso {
    return {
      ...item,
      eventoId: String(item.eventoId ?? item._id ?? `${item.servicoId ?? item.servico_id ?? ''}-${item.diaId ?? item.dia_id ?? ''}`),
      servicoId: String(item.servicoId ?? item.servico_id ?? ''),
      diaId: String(item.diaId ?? item.dia_id ?? '')
    };
  }
}
