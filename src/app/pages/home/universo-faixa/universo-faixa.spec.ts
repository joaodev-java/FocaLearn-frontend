import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UniversoFaixa } from './universo-faixa';

describe('UniversoFaixa', () => {
  let component: UniversoFaixa;
  let fixture: ComponentFixture<UniversoFaixa>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [UniversoFaixa]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UniversoFaixa);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
