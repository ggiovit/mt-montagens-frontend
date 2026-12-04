import { computed, inject, Injectable, signal } from '@angular/core';
import { Cliente, ClienteService } from './cliente.service';
import { Servico, ServicoService } from './servico.service';

export type TipoNotificacao = 'atendimento_hoje' | 'atendimento_amanha' | 'servico_atrasado' | 'recebimento_atrasado' | 'recebimento_proximo';
export interface Notificacao { id: string; tipo: TipoNotificacao; titulo: string; descricao: string; rota: string; data: string; prioridade: number; }

const hojeLocal = (): string => { const data = new Date(); return `${data.getFullYear()}-${String(data.getMonth() + 1).padStart(2, '0')}-${String(data.getDate()).padStart(2, '0')}`; };
const adicionarDias = (data: string, dias: number): string => { const [ano, mes, dia] = data.split('-').map(Number); const resultado = new Date(ano, mes - 1, dia + dias); return `${resultado.getFullYear()}-${String(resultado.getMonth() + 1).padStart(2, '0')}-${String(resultado.getDate()).padStart(2, '0')}`; };
const diferencaDias = (data: string, referencia: string): number => Math.round((new Date(`${data}T12:00:00`).getTime() - new Date(`${referencia}T12:00:00`).getTime()) / 86400000);

@Injectable({ providedIn: 'root' })
export class NotificacoesService {
  private readonly clienteService = inject(ClienteService);
  private readonly servicoService = inject(ServicoService);
  private readonly clientes = signal<Cliente[]>([]);
  private readonly servicos = signal<Servico[]>([]);
  private readonly diaReferencia = signal(hojeLocal());
  private readonly chaveLidas = 'mt-montagens-notificacoes-lidas-v1';
  private readonly lidas = signal<Set<string>>(this.carregarLidas());

  constructor() { this.recarregar(); }
  recarregar(): void {
    this.clienteService.listar().subscribe({ next: resposta => this.clientes.set(resposta.data ?? []) });
    this.servicoService.listar().subscribe({ next: resposta => this.servicos.set(resposta.data ?? []) });
  }
  atualizarData(): void { this.diaReferencia.set(hojeLocal()); this.recarregar(); }
  marcarComoLida(id: string): void { const ids = new Set(this.lidas()); ids.add(id); this.lidas.set(ids); try { localStorage.setItem(this.chaveLidas, JSON.stringify([...ids])); } catch { /* opcional */ } }

  readonly avisos = computed<Notificacao[]>(() => {
    const hoje = this.diaReferencia(); const amanha = adicionarDias(hoje, 1); const avisos: Notificacao[] = []; const clientes = this.clientes(); const lidas = this.lidas();
    const adicionar = (aviso: Notificacao) => { if (!lidas.has(aviso.id)) avisos.push(aviso); };
    for (const servico of this.servicos()) {
      const data = servico.dataInicio?.slice(0, 10); if (!data || servico.status === 'concluido' || servico.status === 'cancelado') continue;
      const nome = clientes.find(cliente => cliente.id === servico.clienteId)?.nome ?? 'Cliente não encontrado'; const hora = servico.dataInicio.split('T')[1]?.slice(0, 5); const horario = hora ? ` às ${hora}` : '';
      if (data === hoje || data === amanha) { const hojeEvento = data === hoje; adicionar({ id: `agenda-${servico.id}-${data}`, tipo: hojeEvento ? 'atendimento_hoje' : 'atendimento_amanha', titulo: hojeEvento ? 'Atendimento hoje' : 'Atendimento amanhã', descricao: `${servico.titulo} para ${nome}${horario}.`, rota: `/agenda?data=${data}`, data, prioridade: hojeEvento ? 1 : 2 }); }
      else if (data < hoje) { const atraso = -diferencaDias(data, hoje); adicionar({ id: `servico-atrasado-${servico.id}-${data}`, tipo: 'servico_atrasado', titulo: 'Atendimento em atraso', descricao: `${servico.titulo} para ${nome} está há ${atraso} ${atraso === 1 ? 'dia' : 'dias'} sem conclusão registrada.`, rota: `/servicos/${encodeURIComponent(servico.id)}/editar`, data, prioridade: 3 }); }
    }
    return avisos.sort((a, b) => a.prioridade - b.prioridade || a.data.localeCompare(b.data));
  });
  readonly total = computed(() => this.avisos().length);
  private carregarLidas(): Set<string> { try { const valor = localStorage.getItem(this.chaveLidas); const itens = valor ? JSON.parse(valor) : []; return new Set(Array.isArray(itens) ? itens.filter(item => typeof item === 'string') : []); } catch { return new Set(); } }
}
