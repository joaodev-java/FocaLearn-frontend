import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { UniversoService } from '../../../core/services/universoService';
import { taxaDoAssunto } from '../../../core/models/universo';

// posições fixas sobre as órbitas do mini sistema (viewBox 320x150)
const POSICOES = [
  { x: 199, y: 66 },
  { x: 86, y: 64 },
  { x: 268, y: 100 },
  { x: 52, y: 101 },
  { x: 118, y: 124 },
];

@Component({
  selector: 'app-universo-faixa',
  imports: [RouterLink],
  template: `
    <section class="faixa" aria-label="Seu universo">
      <svg viewBox="0 0 320 150" class="mini" role="img" [attr.aria-label]="descricao()">
        <g fill="none" stroke="#1e293b">
          <ellipse cx="160" cy="75" rx="45" ry="20" />
          <ellipse cx="160" cy="75" rx="85" ry="34" />
          <ellipse cx="160" cy="75" rx="125" ry="52" /> 
        </g>
        <circle cx="160" cy="75" r="12" fill="#ffb454" opacity=".3" />
        <circle cx="160" cy="75" r="8" fill="#ffb454" />
        @for (p of planetas(); track p.id) {
          <circle [attr.cx]="p.x" [attr.cy]="p.y" [attr.r]="p.r + 6" fill="#3b82f6" [attr.opacity]="0.12 + p.taxa * 0.25" />
          <circle [attr.cx]="p.x" [attr.cy]="p.y" [attr.r]="p.r" fill="#3b82f6" [attr.opacity]="0.4 + p.taxa * 0.6" />
          <text [attr.x]="p.x" [attr.y]="p.y + p.r + 14" text-anchor="middle" font-size="11" fill="#cbd5e1">{{ p.titulo }}</text>
        }
      </svg>

      <div class="texto">
        <h2>Seu universo</h2>
        @if (lider(); as l) {
          <p>{{ planetas().length }} assuntos em órbita. {{ l.titulo }} é o mais avançado, com {{ l.pct }}%.</p>
        }
      </div>

      <a class="botao" routerLink="/progresso">Abrir universo</a>
    </section>
  `,
  styles: `
    .faixa { display: flex; align-items: center; gap: 32px; padding: 16px 32px; background: #0f172a; border: 1px solid #1e293b; border-radius: 20px; color: #e6ebff; }
    .mini { width: 280px; max-width: 100%; flex: 0 0 auto; }
    .texto { flex: 1; }
    h2 { margin: 0; font-size: 20px; }
    p { margin: 6px 0 0; font-size: 14px; color: #94a3b8; }
    .botao { display: inline-flex; align-items: center; min-height: 44px; padding: 0 22px; border-radius: 12px; background: #3b82f6; color: #0b1120; font-weight: 700; text-decoration: none; }
    .botao:hover { background: #60a5fa; }
    @media (max-width: 700px) { .faixa { flex-direction: column; align-items: flex-start; } }
  `,
})
export class UniversoFaixa {
  private service = inject(UniversoService);

  readonly planetas = computed(() =>
    this.service
      .assuntos()
      .map((a) => ({ id: a.id, titulo: a.titulo, taxa: taxaDoAssunto(a) }))
      .sort((x, y) => y.taxa - x.taxa)
      .slice(0, POSICOES.length)
      .map((a, i) => ({
        ...a,
        ...POSICOES[i],
        r: 6 + a.taxa * 5,
        pct: Math.round(a.taxa * 100),
      }))
  );

  readonly lider = computed(() => this.planetas()[0]);

  readonly descricao = computed(() =>
    'Mini sistema solar: ' + this.planetas().map((p) => `${p.titulo} ${p.pct}%`).join(', ')
  );
}