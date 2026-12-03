import { Injectable, signal } from '@angular/core';

/**
 * Preferências demonstrativas do front-end. Não representa a conta real usada na autenticação.
 * Nenhuma senha é armazenada aqui. Substituir por endpoints protegidos na integração com a API.
 */
export interface DadosContaDemo {
  nome: string;
  email: string;
}

export interface DadosEmpresaDemo {
  nomeFantasia: string;
  telefone: string;
  endereco: string;
}

const CONTA_PADRAO: DadosContaDemo = {
  nome: 'Administrador',
  email: ''
};
const EMPRESA_PADRAO: DadosEmpresaDemo = {
  nomeFantasia: 'MT Montagens',
  telefone: '',
  endereco: ''
};

@Injectable({ providedIn: 'root' })
export class ConfiguracoesStore {
  private readonly chaveConta = 'mt-montagens-config-conta-demo-v1';
  private readonly chaveEmpresa = 'mt-montagens-config-empresa-demo-v1';

  readonly conta = signal<DadosContaDemo>(this.carregarConta());
  readonly empresa = signal<DadosEmpresaDemo>(this.carregarEmpresa());

  salvarConta(dados: DadosContaDemo): void {
    const atualizados = { nome: dados.nome.trim(), email: dados.email.trim() };
    this.conta.set(atualizados);
    this.persistir(this.chaveConta, atualizados);
  }

  salvarEmpresa(dados: DadosEmpresaDemo): void {
    const atualizados = {
      nomeFantasia: dados.nomeFantasia.trim(),
      telefone: dados.telefone.trim(),
      endereco: dados.endereco.trim()
    };
    this.empresa.set(atualizados);
    this.persistir(this.chaveEmpresa, atualizados);
  }

  private persistir(chave: string, dados: DadosContaDemo | DadosEmpresaDemo): void {
    if (typeof window === 'undefined') return;
    try { window.localStorage.setItem(chave, JSON.stringify(dados)); }
    catch { /* Sem armazenamento: a alteração permanece na sessão. */ }
  }

  private carregarConta(): DadosContaDemo {
    const valor = this.ler(this.chaveConta);
    return valor && typeof valor['nome'] === 'string' && typeof valor['email'] === 'string'
      ? { nome: valor['nome'], email: valor['email'] }
      : CONTA_PADRAO;
  }

  private carregarEmpresa(): DadosEmpresaDemo {
    const valor = this.ler(this.chaveEmpresa);
    return valor && typeof valor['nomeFantasia'] === 'string' &&
      typeof valor['telefone'] === 'string' && typeof valor['endereco'] === 'string'
      ? { nomeFantasia: valor['nomeFantasia'], telefone: valor['telefone'], endereco: valor['endereco'] }
      : EMPRESA_PADRAO;
  }

  private ler(chave: string): Record<string, unknown> | null {
    if (typeof window === 'undefined') return null;
    try {
      const texto = window.localStorage.getItem(chave);
      if (!texto) return null;
      const dados: unknown = JSON.parse(texto);
      return dados !== null && typeof dados === 'object' && !Array.isArray(dados)
        ? dados as Record<string, unknown> : null;
    } catch { return null; }
  }
}
