import { Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { RankingService } from '../../core/services/rankingService';
import { formatarTempo } from '../../core/models/ranking';

const SLOTS = [
  { x: 170, y: 150 }, { x: 430, y: 130 }, { x: 250, y: 350 },
  { x: 480, y: 380 }, { x: 90, y: 400 }, { x: 540, y: 250 },
];
const ANGULOS = [-0.5, -0.2, 2.8, 0.3, 3.4, -0.9];

@Component({
  selector: 'app-galaxia',
  imports: [],
  templateUrl: './galaxia.html',
  styleUrl: './galaxia.css',
})
export class Galaxia {
  private rk = inject(RankingService);
  private router = inject(Router);

  readonly formatarTempo = formatarTempo;
  readonly escopo = signal<string>('geral');
  readonly assuntos = this.rk.assuntos;
  readonly linhas = computed(() => this.rk.ranking(this.escopo()));

  readonly nomeEscopo = computed(
    () => this.assuntos().find((a) => a.chave === this.escopo())?.nome ?? 'Geral'
  );

  // O tamanho do sol e da órbita cresce com os pontos do assunto.
  readonly sistemas = computed(() =>
    this.rk.meusSistemas().slice(0, SLOTS.length).map((s, i) => {
      const rx = 52 + s.pontos * 0.42;
      const ry = rx * 0.42;
      const { x, y } = SLOTS[i];
      return {
        chave: s.assuntoChave, nome: s.assuntoNome, pontos: s.pontos,
        x, y, rx, ry, sol: 7 + s.pontos * 0.08,
        px: x + rx * Math.cos(ANGULOS[i]), py: y + ry * Math.sin(ANGULOS[i]),
        rotulo: `${s.assuntoNome}: ${s.pontos} pontos, ${s.acertos} de ${s.total} acertos`,
      };
    })
  );

  escolher(escopo: string) { this.escopo.set(escopo); }

  abrir() {
    // ajuste para a rota real do componente Universo
    this.router.navigate(['/app/universo', this.escopo()]);
  }

  irParaDesafios() { this.router.navigate(['/app/desafios']); }
}