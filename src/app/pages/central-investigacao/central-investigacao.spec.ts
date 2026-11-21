import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CentralInvestigacao } from './central-investigacao';

describe('CentralInvestigacao', () => {
  let component: CentralInvestigacao;
  let fixture: ComponentFixture<CentralInvestigacao>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CentralInvestigacao]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CentralInvestigacao);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
