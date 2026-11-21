import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OrdenarCodigo } from './ordenar-codigo';

describe('OrdenarCodigo', () => {
  let component: OrdenarCodigo;
  let fixture: ComponentFixture<OrdenarCodigo>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [OrdenarCodigo]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OrdenarCodigo);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
