import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Servicos } from './servicos';

describe('Servicos', () => {
  it('should render the services page', async () => {
    await TestBed.configureTestingModule({ imports: [Servicos], providers: [provideRouter([])] }).compileComponents();
    const fixture = TestBed.createComponent(Servicos);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Serviços');
  });
});
