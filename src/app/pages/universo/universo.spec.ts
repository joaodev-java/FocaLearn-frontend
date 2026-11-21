import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Universo } from './universo';

describe('Universo', () => {
  let component: Universo;
  let fixture: ComponentFixture<Universo>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [Universo]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Universo);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
