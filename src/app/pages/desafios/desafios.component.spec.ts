import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Desafios } from './desafios.component';

describe('Desafios', () => {
  let component: Desafios;
  let fixture: ComponentFixture<Desafios>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [Desafios]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Desafios);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
