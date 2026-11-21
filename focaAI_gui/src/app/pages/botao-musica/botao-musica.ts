import { Component, inject } from '@angular/core';
import { MusicaService } from '../../core/services/musica.service';

@Component({
  selector: 'app-botao-musica',
  template: `
    <button
      type="button"
      class="btn-musica"
      (click)="musica.alternar()"
      [attr.aria-pressed]="musica.ligada()"
      [title]="musica.ligada() ? 'Desligar música' : 'Ligar música'"
      aria-label="Música de fundo">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M11 5 6 9H3v6h3l5 4V5z" />
        @if (musica.ligada()) {
          <path d="M15.5 8.5a5 5 0 0 1 0 7" />
          <path d="M18.5 5.5a9 9 0 0 1 0 13" />
        } @else {
          <path d="m16 9 5 6M21 9l-5 6" />
        }
      </svg>
    </button>
  `,
  styles: `
    .btn-musica {
      display: inline-grid;
      place-items: center;
      width: 40px;
      height: 40px;
      background: transparent;
      border: 1px solid #1c2a4a;
      border-radius: 50%;
      color: #9fb0cf;
      cursor: pointer;
      transition: border-color 0.2s, color 0.2s;
    }
    .btn-musica[aria-pressed='true'] {
      color: #2f7bff;
      border-color: #2f7bff;
    }
    .btn-musica:hover {
      color: #f2f5fb;
    }
    .btn-musica:focus-visible {
      outline: 2px solid #2f7bff;
      outline-offset: 3px;
    }
    svg {
      width: 20px;
      height: 20px;
      fill: none;
      stroke: currentColor;
      stroke-width: 1.8;
      stroke-linecap: round;
      stroke-linejoin: round;
    }
  `,
})
export class BotaoMusica {
  musica = inject(MusicaService);
}