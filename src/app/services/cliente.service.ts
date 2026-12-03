import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';

export interface Cliente {
  id: string;
  nome: string;
  telefone: string;
  endereco: string;
  createdAt?: string;
  updatedAt?: string;
}

type ClienteApi = Omit<Cliente, 'id'> & {
  id?: string | number;
  _id?: string | number;
};

/** Corpo do POST: nome, telefone e endereco são obrigatórios. */
export interface CriarClienteRequest {
  nome: string;
  telefone: string;
  endereco: string;
}

/** Corpo do PUT: qualquer combinação dos campos. */
export type AtualizarClienteRequest = Partial<CriarClienteRequest>;

/**
 * Serviço vinculado ao cliente (retornado em GET /clientes/:id).
 * Ajuste os campos conforme a Parte de Serviços da sua API.
 */
export interface ServicoCliente {
  id: string;
  [campo: string]: unknown;
}

export interface ClienteDetalhe extends Cliente {
  servicos: ServicoCliente[];
}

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
export class ClienteService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'https://api-pi-10xy.onrender.com/api/clientes';

  /** 3.1 Cadastrar cliente (admin) */
  criar(cliente: CriarClienteRequest): Observable<ApiResponse<Cliente>> {
    console.log('Criando cliente:', cliente);
    return this.http.post<ApiResponse<Cliente>>(this.baseUrl, cliente);
  }

  /** 3.2 Listar clientes; `busca` filtra por nome ou telefone (opcional) */
  listar(busca?: string): Observable<ApiListResponse<Cliente>> {
    let params = new HttpParams();
    const termo = busca?.trim();
    if (termo) {
      params = params.set('busca', termo);
    }
    return this.http.get<ApiListResponse<ClienteApi>>(this.baseUrl, { params }).pipe(
      map(resposta => ({
        ...resposta,
        data: (resposta.data ?? []).map(cliente => this.normalizarCliente(cliente))
      }))
    );
  }

  /** 3.3 Detalhar cliente com histórico de serviços */
  buscarPorId(id: string): Observable<ApiResponse<ClienteDetalhe>> {
    return this.http.get<ApiResponse<ClienteDetalhe & ClienteApi>>(`${this.baseUrl}/${id}`).pipe(
      map(resposta => ({
        ...resposta,
        data: this.normalizarCliente(resposta.data) as ClienteDetalhe
      }))
    );
  }

  /** 3.4 Atualizar cliente (qualquer combinação de campos) */
  atualizar(
    id: string,
    dados: AtualizarClienteRequest
  ): Observable<ApiResponse<Cliente>> {
    const idNormalizado = id?.trim();

    if (!idNormalizado) {
      throw new Error('É necessário informar o ID do cliente para atualizá-lo.');
    }

    return this.http.put<ApiResponse<Cliente>>(
      `${this.baseUrl}/${encodeURIComponent(idNormalizado)}`,
      dados
    );
  }

  private normalizarCliente(cliente: ClienteApi): Cliente {
    return {
      ...cliente,
      id: String(cliente.id ?? cliente._id ?? '')
    };
  }
}
