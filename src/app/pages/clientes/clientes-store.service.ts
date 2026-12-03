import { Injectable, signal } from '@angular/core';

export interface Cliente {
  id: string;
  nome: string;
  telefone: string;
  email: string;
  endereco: string;
}

export type DadosCliente = Omit<Cliente, 'id'>;

const EXEMPLOS: Cliente[] = [
  { id: 'demo-1', nome: 'Carlos Souza', telefone: '(11) 98765-4321', email: 'carlos@exemplo.com', endereco: 'Rua das Flores, 123 – Centro, SP' },
  { id: 'demo-2', nome: 'Mariana Lima', telefone: '(11) 99876-5432', email: 'mariana@exemplo.com', endereco: 'Av. Paulista, 456 – Bela Vista, SP' },
  { id: 'demo-3', nome: 'Paulo Ferreira', telefone: '(11) 99765-3210', email: 'paulo@exemplo.com', endereco: 'Rua do Comércio, 789 – Lapa, SP' },
  { id: 'demo-4', nome: 'Juliana Alves', telefone: '(11) 99654-9870', email: 'juliana@exemplo.com', endereco: 'Rua Nova, 321 – Santana, SP' },
  { id: 'demo-5', nome: 'Roberto Oliveira', telefone: '(11) 99543-2109', email: 'roberto@exemplo.com', endereco: 'Av. Ipiranga, 1000 – República, SP' }
];

@Injectable({ providedIn: 'root' })
export class ClientesStore {
  private readonly chave = 'mt-montagens-clientes-demo-v1';
  readonly clientes = signal<Cliente[]>(this.carregar());

  encontrar(id: string): Cliente | undefined {
    return this.clientes().find(cliente => cliente.id === id);
  }

  salvar(dados: DadosCliente, id?: string): void {
    const normalizados: DadosCliente = {
      nome: dados.nome.trim(),
      telefone: dados.telefone.trim(),
      email: dados.email.trim(),
      endereco: dados.endereco.trim()
    };
    if (id) {
      this.atualizar(this.clientes().map(cliente =>
        cliente.id === id ? { id, ...normalizados } : cliente
      ));
      return;
    }
    const novo: Cliente = {
      id: 'cliente-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8),
      ...normalizados
    };
    this.atualizar([...this.clientes(), novo]);
  }

  excluir(id: string): void {
    this.atualizar(this.clientes().filter(cliente => cliente.id !== id));
  }

  private atualizar(clientes: Cliente[]): void {
    this.clientes.set(clientes);
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(this.chave, JSON.stringify(clientes));
      } catch {
        // Se o armazenamento for bloqueado, os dados permanecem nesta sessão.
      }
    }
  }

  private carregar(): Cliente[] {
    if (typeof window === 'undefined') return EXEMPLOS;
    try {
      const salvo = window.localStorage.getItem(this.chave);
      if (salvo !== null) {
        const parsed: unknown = JSON.parse(salvo);
        if (Array.isArray(parsed)) {
          return parsed.filter((item): item is Cliente =>
            item !== null &&
            typeof item === 'object' &&
            typeof item.id === 'string' &&
            typeof item.nome === 'string' &&
            typeof item.telefone === 'string' &&
            typeof item.email === 'string' &&
            typeof item.endereco === 'string'
          );
        }
      }
    } catch {
      // Os exemplos são usados se o dado local estiver inválido.
    }
    return EXEMPLOS;
  }
}
