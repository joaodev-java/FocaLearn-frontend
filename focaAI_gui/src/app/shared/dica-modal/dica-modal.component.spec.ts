import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DicaModal } from './dica-modal.component';

describe('DicaModal', () => {
  let component: DicaModal;
  let fixture: ComponentFixture<DicaModal>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DicaModal]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DicaModal);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
