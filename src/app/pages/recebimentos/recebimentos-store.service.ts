import { Injectable, signal } from '@angular/core';

export type StatusRecebimento = 'concluido' | 'pendente';
export type FormaPagamento = 'pix' | 'credito' | 'debito' | 'boleto' | 'dinheiro' | 'transferencia';

export interface Recebimento {
  id: string;
  servicoId: string;
  data: string;
  formaPagamento: FormaPagamento;
  valor: number;
  status: StatusRecebimento;
  observacoes: string;
}

export type DadosRecebimento = Omit<Recebimento, 'id'>;

// Dados exclusivamente fictícios, não provenientes do MongoDB.
const EXEMPLOS: Recebimento[] = [
  { id: 'demo-r1', servicoId: 'demo-s1', data: '2026-11-24', formaPagamento: 'credito', valor: 450, status: 'concluido', observacoes: '' },
  { id: 'demo-r2', servicoId: 'demo-s2', data: '2026-11-25', formaPagamento: 'pix', valor: 780, status: 'concluido', observacoes: '' },
  { id: 'demo-r3', servicoId: 'demo-s3', data: '2026-11-26', formaPagamento: 'debito', valor: 320, status: 'pendente', observacoes: '' },
  { id: 'demo-r4', servicoId: 'demo-s4', data: '2026-11-21', formaPagamento: 'boleto', valor: 600, status: 'concluido', observacoes: '' },
  { id: 'demo-r5', servicoId: 'demo-s5', data: '2026-11-19', formaPagamento: 'pix', valor: 1100, status: 'pendente', observacoes: '' }
];

@Injectable({ providedIn: 'root' })
export class RecebimentosStore {
  private readonly chave = 'mt-montagens-recebimentos-demo-v1';
  readonly recebimentos = signal<Recebimento[]>(this.carregar());

  encontrar(id: string): Recebimento | undefined {
    return this.recebimentos().find(registro => registro.id === id);
  }

  salvar(dados: DadosRecebimento, id?: string): void {
    const registro: Recebimento = {
      id: id ?? 'recebimento-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8),
      servicoId: dados.servicoId,
      data: dados.data,
      formaPagamento: dados.formaPagamento,
      valor: Number(dados.valor),
      status: dados.status,
      observacoes: dados.observacoes.trim()
    };
    this.atualizar(id
      ? this.recebimentos().map(item => item.id === id ? registro : item)
      : [...this.recebimentos(), registro]);
  }

  excluir(id: string): void {
    this.atualizar(this.recebimentos().filter(item => item.id !== id));
  }

  private atualizar(dados: Recebimento[]): void {
    this.recebimentos.set(dados);
    if (typeof window !== 'undefined') {
      try { window.localStorage.setItem(this.chave, JSON.stringify(dados)); }
      catch { /* Conserva na memória se o navegador bloquear localStorage. */ }
    }
  }

  private carregar(): Recebimento[] {
    if (typeof window === 'undefined') return EXEMPLOS;
    try {
      const salvo = window.localStorage.getItem(this.chave);
      if (salvo !== null) {
        const parsed: unknown = JSON.parse(salvo);
        if (Array.isArray(parsed)) return parsed.filter((item): item is Recebimento =>
          item !== null && typeof item === 'object' &&
          typeof item.id === 'string' && typeof item.servicoId === 'string' &&
          typeof item.data === 'string' && typeof item.formaPagamento === 'string' &&
          typeof item.valor === 'number' && Number.isFinite(item.valor) &&
          typeof item.status === 'string' && (item.status === 'concluido' || item.status === 'pendente') &&
          typeof item.observacoes === 'string');
      }
    } catch { /* Reinicia exemplos se os dados locais estiverem inválidos. */ }
    return EXEMPLOS;
  }
}
