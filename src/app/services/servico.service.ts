import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';

/* ---------- Tipos de status ---------- */

export type StatusServico =
  | 'agendado'
  | 'em_andamento'
  | 'concluido'
  | 'cancelado';

export type StatusDiaTrabalho =
  | 'agendado'
  | 'em_andamento'
  | 'concluido'
  | 'pendente'
  | 'cancelado';

/* ---------- Modelos ---------- */

export interface DiaTrabalho {
  _id: string;
  data: string; // ISO 8601
  status: StatusDiaTrabalho;
  observacao?: string;
}

export interface ClienteResumo {
  id: string;
  nome: string;
  telefone: string;
  endereco: string;
}

export interface FuncionarioEquipe {
  id: string;
  nome: string;
  telefone: string;
  ativo: boolean;
}

/** Item retornado na listagem (GET /servicos). */
export interface Servico {
  id: string;
  titulo: string;
  descricao: string;
  tipoMovel?: string;
  endereco?: string;
  valor?: number;
  status: StatusServico;
  dataInicio: string;
  dataFim?: string;
  clienteId?: string | null;
  funcionariosID?: string[];
  diasTrabalho?: DiaTrabalho[];
  createdAt?: string;
  updatedAt?: string;
}

type ServicoApi = Omit<Servico, 'id'> & {
  id?: string | number;
  _id?: string | number;
};

/** Retorno de GET /servicos/:id (com cliente e equipe expandidos). */
export interface ServicoDetalhe extends Omit<Servico, 'diasTrabalho'> {
  cliente: ClienteResumo | null;
  equipe: FuncionarioEquipe[];
  diasTrabalho: DiaTrabalho[];
}

/* ---------- Requests ---------- */

export interface NovoDiaTrabalho {
  data: string;
  status?: StatusDiaTrabalho;
  observacao?: string;
}

/** 4.1 — obrigatórios: titulo, descricao, dataInicio. */
export interface CriarServicoRequest {
  titulo: string;
  descricao: string;
  dataInicio: string;
  dataFim?: string;
  tipoMovel?: string;
  endereco?: string;
  valor?: number;
  clienteId?: string;
  funcionariosID?: string[];
  diasTrabalho?: NovoDiaTrabalho[];
}

/** 4.4 — `clienteId: null` desvincula o cliente. */
export interface AtualizarServicoRequest {
  titulo?: string;
  descricao?: string;
  tipoMovel?: string;
  endereco?: string;
  valor?: number;
  clienteId?: string | null;
}

export interface ReagendarServicoRequest {
  dataInicio: string;
  dataFim: string;
}

/** 4.9 — ao menos um campo. */
export type AtualizarDiaTrabalhoRequest = Partial<NovoDiaTrabalho>;

/** Filtros opcionais da listagem (4.2). */
export interface FiltrosServico {
  status?: StatusServico;
  clienteId?: string;
  funcionarioId?: string; // admin
  dataDe?: string;
  dataAte?: string;
  busca?: string;
}

/* ---------- Respostas ---------- */

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

export interface ApiListResponse<T> {
  success: boolean;
  total: number;
  data: T[];
}

@Injectable({ providedIn: 'root' })
export class ServicoService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'https://api-pi-10xy.onrender.com/api/servicos';

  /** 4.1 Cadastrar serviço (admin) */
  criar(servico: CriarServicoRequest): Observable<ApiResponse<Servico>> {
    return this.http.post<ApiResponse<Servico>>(this.baseUrl, servico);
  }

  /** 4.2 Listar serviços (admin e employee; employee já vem filtrado pela API) */
  listar(filtros: FiltrosServico = {}): Observable<ApiListResponse<Servico>> {
    let params = new HttpParams();
    for (const [chave, valor] of Object.entries(filtros)) {
      const texto = typeof valor === 'string' ? valor.trim() : valor;
      if (texto) {
        params = params.set(chave, texto);
      }
    }
    return this.http.get<ApiListResponse<ServicoApi>>(this.baseUrl, { params }).pipe(
      map(resposta => ({
        ...resposta,
        data: (resposta.data ?? []).map(servico => this.normalizarServico(servico))
      }))
    );
  }

  /** 4.3 Detalhar serviço (admin e employee alocado) */
  buscarPorId(id: string): Observable<ApiResponse<ServicoDetalhe>> {
    return this.http.get<ApiResponse<ServicoDetalhe & ServicoApi>>(`${this.baseUrl}/${id}`).pipe(
      map(resposta => ({
        ...resposta,
        data: this.normalizarServico(resposta.data) as ServicoDetalhe
      }))
    );
  }

  /** 4.4 Editar dados gerais (admin) */
  atualizar(
    id: string,
    dados: AtualizarServicoRequest
  ): Observable<ApiResponse<Servico>> {
    return this.http.put<ApiResponse<Servico>>(`${this.baseUrl}/${id}`, dados);
  }

  /** 4.5 Reagendar serviço (admin) */
  reagendar(
    id: string,
    datas: ReagendarServicoRequest
  ): Observable<ApiResponse<Servico>> {
    return this.http.patch<ApiResponse<Servico>>(
      `${this.baseUrl}/${id}/reagendar`,
      datas
    );
  }

  /** 4.6 Alocar / alterar equipe (admin) */
  alterarEquipe(
    id: string,
    funcionariosID: string[]
  ): Observable<ApiResponse<Servico>> {
    return this.http.patch<ApiResponse<Servico>>(
      `${this.baseUrl}/${id}/funcionarios`,
      { funcionariosID }
    );
  }

  /** 4.7 Alterar status geral manualmente (admin) */
  alterarStatus(
    id: string,
    status: StatusServico
  ): Observable<ApiResponse<Servico>> {
    return this.http.patch<ApiResponse<Servico>>(
      `${this.baseUrl}/${id}/status`,
      { status }
    );
  }

  /** 4.8 Adicionar novo dia no diário (admin e employee alocado) */
  adicionarDiaTrabalho(
    id: string,
    dia: NovoDiaTrabalho
  ): Observable<ApiResponse<Servico>> {
    return this.http.post<ApiResponse<Servico>>(
      `${this.baseUrl}/${id}/dias-trabalho`,
      dia
    );
  }

  /** 4.9 Atualizar / finalizar / reagendar um dia específico */
  atualizarDiaTrabalho(
    id: string,
    diaId: string,
    dados: AtualizarDiaTrabalhoRequest
  ): Observable<ApiResponse<Servico>> {
    return this.http.patch<ApiResponse<Servico>>(
      `${this.baseUrl}/${id}/dias-trabalho/${diaId}`,
      dados
    );
  }

  private normalizarServico(servico: ServicoApi): Servico {
    return {
      ...servico,
      id: String(servico.id ?? servico._id ?? '')
    };
  }
}
