import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Agenda } from './agenda';
import { ServicosStore } from '../servicos/servicos-store.service';

describe('Agenda', () => {
  it('exibe o calendário e a seção de atendimentos', async () => {
    await TestBed.configureTestingModule({
      imports: [Agenda],
      providers: [provideRouter([])]
    }).compileComponents();

    const fixture = TestBed.createComponent(Agenda);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Agenda');
    expect(fixture.nativeElement.textContent).toContain('Legenda de status');
    expect(fixture.nativeElement.textContent).toContain('Novo agendamento');
  });

  it('reagenda um serviço e atualiza a data selecionada', async () => {
    await TestBed.configureTestingModule({
      imports: [Agenda],
      providers: [provideRouter([])]
    }).compileComponents();
    const fixture = TestBed.createComponent(Agenda);
    const agenda = fixture.componentInstance;
    const store = TestBed.inject(ServicosStore);
    const servico = store.servicos()[0];
    const proximoDia = '2026-12-14T11:00';

    agenda.iniciarReagendamento(servico);
    agenda.inicioReagendado = proximoDia;
    agenda.fimReagendado = '';
    agenda.salvarReagendamento();

    expect(store.encontrar(servico.id)?.dataInicio).toBe(proximoDia);
    expect(store.encontrar(servico.id)?.reagendado).toBe(true);
    expect(agenda.dataSelecionada).toBe('2026-12-14');
  });
});
