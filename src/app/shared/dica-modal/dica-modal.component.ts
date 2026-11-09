// Salve em: components/dica-modal/dica-modal.ts  (ajuste a pasta ao seu padrão)
import { Component, ElementRef, computed, effect, inject, viewChild } from '@angular/core';
import { DICAS, DicasService } from '../../core/services/dicas.service';

@Component({
  selector: 'app-dica-modal',
  templateUrl: './dica-modal.component.html',
  styleUrl: './dica-modal.component.css',
})
export class DicaModal {
  private dicas = inject(DicasService);
  private dlg = viewChild<ElementRef<HTMLDialogElement>>('dlg');

  readonly dica = computed(() => {
    const c = this.dicas.atual();
    return c ? DICAS[c] : null;
  });

  naoMostrarMais = false;

  constructor() {
    // abre e fecha o <dialog> conforme o serviço; showModal() já cuida de foco, ESC e fundo
    effect(() => {
      const el = this.dlg()?.nativeElement;
      if (!el) return;
      const aberto = this.dicas.atual() !== null;
      if (aberto && !el.open) el.showModal();
      if (!aberto && el.open) el.close();
    });
  }

  fechar() {
    this.dicas.fechar(this.naoMostrarMais);
    this.naoMostrarMais = false;
  }

  /** ESC: fecha pelo nosso caminho, para a dica contar como vista. */
  aoCancelar(evento: Event) {
    evento.preventDefault();
    this.fechar();
  }

  marcar(evento: Event) {
    this.naoMostrarMais = (evento.target as HTMLInputElement).checked;
  }
}