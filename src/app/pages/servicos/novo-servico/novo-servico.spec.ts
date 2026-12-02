import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NovoServico } from './novo-servico';

describe('NovoServico', () => {
  let component: NovoServico;
  let fixture: ComponentFixture<NovoServico>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NovoServico],
    }).compileComponents();

    fixture = TestBed.createComponent(NovoServico);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
