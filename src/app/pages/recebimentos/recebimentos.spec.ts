import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Recebimentos } from './recebimentos';

describe('Recebimentos', () => {
  it('exibe o módulo de recebimentos', async () => {
    await TestBed.configureTestingModule({ imports: [Recebimentos], providers: [provideRouter([])] }).compileComponents();
    const fixture = TestBed.createComponent(Recebimentos);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Recebimentos');
  });
});
