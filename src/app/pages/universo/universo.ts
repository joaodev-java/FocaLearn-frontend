import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { map } from 'rxjs';
import { UniversoService } from '../../core/services/universoService';
import { TrilhaService } from '../../core/services/trilha.service'; 
import {
  Assunto,
  Subtopico,
  explorado,
  taxaDoAssunto,
  taxaDoSubtopico,
} from '../../core/models/universo';

interface Planeta {
  id: string;
  sub: Subtopico;
  x: number;
  y: number;
  r: number;
  taxa: number;
  explorado: boolean;
  proximo: boolean;
  legenda: string;
  rotulo: string;
}

export interface ModuloApi {
  titulo: string;
  descricao: string;
}

export interface DesafioApi {
  id: number;
  tipo: 'escolha' | 'bug' | 'ordenar' | 'complete' | 'central-investigacao';
  titulo: string;
  dificuldade: 'facil' | 'medio' | 'dificil';
  dica: string;
  explicacao: string;
  pergunta?: string;
  codigo?: string;
  correta?: string;
  linhas?: string[];
  pistas?: { id: string; nome: string; tipo: string; conteudo: string; relevante: string }[];
  causas?: string[];
}
export interface TrilhaApi {
  id: number;
  titulo: string;
  modulos: ModuloApi[];
  desafios: DesafioApi[];
}

const CX = 640;
const CY = 400;
const ORBITAS = [
  { rx: 130, ry: 55 },
  { rx: 230, ry: 95 },
  { rx: 330, ry: 135 },
  { rx: 430, ry: 175 },
];
const ANGULO_INICIAL = [5.7, 2.9, 0.7, 4.0];

@Component({
  selector: 'app-universo',
  templateUrl: './universo.html',
  styleUrl: './universo.css',
})
export class Universo {
  private service = inject(UniversoService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private trilhaService = inject(TrilhaService);


  readonly orbitas = ORBITAS;
  readonly estrelas = [
    [90, 420, 1.5], [210, 640, 1.2], [380, 90, 1.5], [470, 700, 1.2],
    [560, 60, 1], [700, 720, 1.5], [830, 80, 1.2], [960, 690, 1.5],
    [1090, 110, 1], [1150, 620, 1.5], [1210, 400, 1.2], [640, 150, 1.2],
  ];
  readonly todos = this.service.assuntos;


  // Lê o assunto da rota (/universo/:assuntoId). Se não houver, usa o primeiro.
  private idDaRota = toSignal(
    this.route.paramMap.pipe(map((p) => p.get('assuntoId'))),
    { initialValue: null }
  );

  readonly assunto = computed<Assunto | undefined>(() => {
    const lista = this.service.assuntos();
    return lista.find((a) => a.id === this.idDaRota()) ?? lista[0];
  });

  readonly proximo = computed(() =>
    this.assunto()?.subtopicos.find((s) => !explorado(s))
  );

  readonly resumo = computed(() => {
    const a = this.assunto();
    const subs = a?.subtopicos ?? [];
    const exp = subs.filter(explorado).length;
    return {
      planetas: subs.length,
      explorados: exp,
      pendentes: subs.length - exp,
      acerto: a ? Math.round(taxaDoAssunto(a) * 100) : 0,
    };
  });

  // Mais dominado fica mais perto do centro; não explorado fica na órbita externa.
  readonly planetas = computed<Planeta[]>(() => {
    const a = this.assunto();
    if (!a) return [];

    const ordenados = [...a.subtopicos].sort((x, y) => {
      if (explorado(x) !== explorado(y)) return explorado(x) ? -1 : 1;
      return taxaDoSubtopico(y) - taxaDoSubtopico(x);
    });

    const n = ordenados.length;
    const orbitaDe = ordenados.map((_, k) => Math.min(3, Math.floor((k * 4) / n)));
    const proximoId = this.proximo()?.id;

    return ordenados.map((s, k) => {
      const o = orbitaDe[k];
      const noAnel = orbitaDe.filter((v) => v === o).length;
      const posicao = orbitaDe.slice(0, k).filter((v) => v === o).length;
      const ang = ANGULO_INICIAL[o] + posicao * ((2 * Math.PI) / noAnel);

      const exp = explorado(s);
      const taxa = taxaDoSubtopico(s);
      const pct = Math.round(taxa * 100);

      return {
        id: s.id,
        sub: s,
        x: CX + ORBITAS[o].rx * Math.cos(ang),
        y: CY + ORBITAS[o].ry * Math.sin(ang),
        r: exp ? 14 + taxa * 5 : 16,
        taxa,
        explorado: exp,
        proximo: s.id === proximoId,
        legenda: exp ? `${s.titulo} · ${pct}%` : s.titulo,
        rotulo: exp
          ? `${s.titulo}: ${s.acertos} de ${s.tentativas} acertos`
          : `${s.titulo}: ainda não explorado`,
      };
    });
  });

  pct(s: Subtopico): number {
    return Math.round(taxaDoSubtopico(s) * 100);
  }

  explorado = explorado;

  abrir(s: Subtopico) {
  const a = this.assunto();
  if (!a) return;
  this.trilhaService.selecionar(a.id);
  this.router.navigate(['/app/desafios']);
}
  trocar(id: string) {
    console.log('trocar', id);
    this.router.navigate(['app/universo', id]);
  }

}