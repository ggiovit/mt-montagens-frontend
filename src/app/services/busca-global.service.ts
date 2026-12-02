import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class BuscaGlobalService {
  readonly termo = signal('');

  definir(valor: string): void {
    this.termo.set(valor);
  }

  corresponde(valores: string[]): boolean {
    const termo = this.normalizar(this.termo());
    return !!termo && valores.some(valor => this.normalizar(valor).includes(termo));
  }

  private normalizar(valor: string): string {
    return valor.toLocaleLowerCase('pt-BR').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }
}
