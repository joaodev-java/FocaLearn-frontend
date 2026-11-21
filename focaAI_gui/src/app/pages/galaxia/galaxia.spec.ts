import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Galaxia } from './galaxia';

describe('Galaxia', () => {
  let component: Galaxia;
  let fixture: ComponentFixture<Galaxia>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [Galaxia]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Galaxia);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
