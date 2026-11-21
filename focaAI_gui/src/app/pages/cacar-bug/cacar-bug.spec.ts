import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CacarBug } from './cacar-bug';

describe('CacarBug', () => {
  let component: CacarBug;
  let fixture: ComponentFixture<CacarBug>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CacarBug]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CacarBug);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
