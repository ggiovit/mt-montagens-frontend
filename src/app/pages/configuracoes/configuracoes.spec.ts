import { TestBed } from '@angular/core/testing';
import { Configuracoes } from './configuracoes';

describe('Configuracoes', () => {
  it('mostra as três seções de configuração', async () => {
    await TestBed.configureTestingModule({ imports: [Configuracoes] }).compileComponents();
    const fixture = TestBed.createComponent(Configuracoes);
    fixture.detectChanges();
    const texto = fixture.nativeElement.textContent as string;
    expect(texto).toContain('Minha conta');
    expect(texto).toContain('Segurança da conta');
    expect(texto).toContain('Informações da empresa');
  });

  it('não oferece alteração de senha sem API de autenticação', async () => {
    await TestBed.configureTestingModule({ imports: [Configuracoes] }).compileComponents();
    const fixture = TestBed.createComponent(Configuracoes);
    fixture.detectChanges();
    const botao = fixture.nativeElement.querySelector('button[disabled]') as HTMLButtonElement;
    expect(botao).toBeTruthy();
    expect(botao.textContent).toContain('Atualizar senha');
  });
});
