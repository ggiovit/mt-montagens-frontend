import { Injectable, signal } from '@angular/core';

export type StatusServico = 'agendado' | 'em_andamento' | 'concluido' | 'cancelado';

export interface RegistroStatus {
  status: StatusServico;
  data: string;
}

export interface Servico {
  id: string;
  clienteId: string;
  titulo: string;
  descricao: string;
  dataInicio: string;
  dataFim: string;
  status: StatusServico;
  valor: number;
  historico: RegistroStatus[];
  reagendado?: boolean;
}

export type DadosServico = Pick<Servico, 'clienteId' | 'titulo' | 'descricao' | 'dataInicio' | 'dataFim' | 'status' | 'valor'>;

const EXEMPLOS: Servico[] = [
  { id: 'demo-s1', clienteId: 'demo-1', titulo: 'Montagem de guarda-roupa', descricao: 'Montagem de guarda-roupa', dataInicio: '2026-12-04T14:00', dataFim: '', status: 'agendado', valor: 450, historico: [] },
  { id: 'demo-s2', clienteId: 'demo-2', titulo: 'Montagem de cozinha', descricao: 'Montagem de cozinha planejada', dataInicio: '2026-12-05T09:00', dataFim: '', status: 'em_andamento', valor: 750, historico: [] },
  { id: 'demo-s3', clienteId: 'demo-3', titulo: 'Montagem de mesa e cadeiras', descricao: 'Montagem de mesa e cadeiras', dataInicio: '2026-12-06T15:00', dataFim: '', status: 'agendado', valor: 320, historico: [] },
  { id: 'demo-s4', clienteId: 'demo-4', titulo: 'Montagem de cama', descricao: 'Montagem de cama', dataInicio: '2026-11-19T10:00', dataFim: '', status: 'concluido', valor: 380, historico: [] },
  { id: 'demo-s5', clienteId: 'demo-5', titulo: 'Instalação de painel', descricao: 'Instalação de painel de TV', dataInicio: '2026-11-18T16:00', dataFim: '', status: 'concluido', valor: 420, historico: [] }
];

@Injectable({ providedIn: 'root' })
export class ServicosStore {
  private readonly chave = 'mt-montagens-servicos-demo-v1';
  readonly servicos = signal<Servico[]>(this.carregar());

  encontrar(id: string): Servico | undefined {
    return this.servicos().find(servico => servico.id === id);
  }

  salvar(dados: DadosServico, id?: string): void {
    const anteriores = id ? this.encontrar(id) : undefined;
    const statusAlterado = anteriores && anteriores.status !== dados.status;
    const historico = [...(anteriores?.historico ?? [])];
    if (statusAlterado) historico.push({ status: dados.status, data: new Date().toISOString() });
    const servico: Servico = {
      id: id ?? 'servico-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8),
      clienteId: dados.clienteId,
      titulo: dados.titulo.trim(),
      descricao: dados.descricao.trim(),
      dataInicio: dados.dataInicio,
      dataFim: dados.dataFim,
      status: dados.status,
      valor: Number(dados.valor),
      historico,
      reagendado: anteriores?.reagendado ?? false
    };
    if (id) {
      this.atualizar(this.servicos().map(s => s.id === id ? servico : s));
    } else {
      this.atualizar([...this.servicos(), servico]);
    }
  }

  reagendar(id: string, dataInicio: string, dataFim: string): void {
    const atual = this.encontrar(id);
    if (!atual || !dataInicio || (dataFim && dataFim < dataInicio)) return;
    this.atualizar(this.servicos().map(s => s.id === id ? {
      ...s, dataInicio, dataFim, status: 'agendado' as StatusServico, reagendado: true,
      historico: [...s.historico, { status: 'agendado' as StatusServico, data: new Date().toISOString() }]
    } : s));
  }

  alterarStatus(id: string, status: StatusServico): void {
    const atual = this.encontrar(id);
    if (!atual || atual.status === status) return;
    this.atualizar(this.servicos().map(s => s.id === id ? {
      ...s, status, historico: [...s.historico, { status, data: new Date().toISOString() }]
    } : s));
  }

  excluir(id: string): void {
    this.atualizar(this.servicos().filter(s => s.id !== id));
  }

  private atualizar(servicos: Servico[]): void {
    this.servicos.set(servicos);
    if (typeof window !== 'undefined') {
      try { window.localStorage.setItem(this.chave, JSON.stringify(servicos)); }
      catch { /* Armazenamento indisponível: mantém os dados somente nesta sessão. */ }
    }
  }

  private carregar(): Servico[] {
    if (typeof window === 'undefined') return EXEMPLOS;
    try {
      const salvo = window.localStorage.getItem(this.chave);
      if (salvo !== null) {
        const parsed: unknown = JSON.parse(salvo);
        if (Array.isArray(parsed)) return parsed.filter((v): v is Servico =>
          v !== null && typeof v === 'object' &&
          typeof v.id === 'string' && typeof v.clienteId === 'string' &&
          typeof v.titulo === 'string' && typeof v.descricao === 'string' &&
          typeof v.dataInicio === 'string' && typeof v.dataFim === 'string' &&
          typeof v.status === 'string' && typeof v.valor === 'number' &&
          Array.isArray(v.historico));
      }
    } catch { /* Usa registros de demonstração se houver dados inválidos. */ }
    return EXEMPLOS;
  }
}
