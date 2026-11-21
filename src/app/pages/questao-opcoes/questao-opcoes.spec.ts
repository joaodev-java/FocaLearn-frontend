import { ComponentFixture, TestBed } from '@angular/core/testing';

import { QuestaoOpcoes } from './questao-opcoes';

describe('QuestaoOpcoes', () => {
  let component: QuestaoOpcoes;
  let fixture: ComponentFixture<QuestaoOpcoes>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [QuestaoOpcoes]
    })
    .compileComponents();

    fixture = TestBed.createComponent(QuestaoOpcoes);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
