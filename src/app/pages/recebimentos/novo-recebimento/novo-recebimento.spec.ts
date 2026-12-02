import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NovoRecebimento } from './novo-recebimento';

describe('NovoRecebimento', () => {
  let component: NovoRecebimento;
  let fixture: ComponentFixture<NovoRecebimento>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NovoRecebimento],
    }).compileComponents();

    fixture = TestBed.createComponent(NovoRecebimento);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
