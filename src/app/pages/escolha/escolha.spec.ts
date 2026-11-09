import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Escolha } from './escolha';

describe('Escolha', () => {
  let component: Escolha;
  let fixture: ComponentFixture<Escolha>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [Escolha]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Escolha);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
