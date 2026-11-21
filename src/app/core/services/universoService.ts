import { Injectable, computed, inject } from '@angular/core';
import { TrilhaService } from './trilha.service';
import { Assunto } from '../models/universo';

@Injectable({ providedIn: 'root' })
export class UniversoService {
  private trilhaService = inject(TrilhaService);

  readonly assuntos = computed<Assunto[]>(() =>
  this.trilhaService.trilhas().map((t) => ({
    id: t.id,
    titulo: t.titulo,
    subtopicos: this.trilhaService.modulosDe(t).map((m) => ({
      id: String(m.id),
      titulo: m.titulo,
      acertos: m.estrelas,
      tentativas: m.respondidas,
    })),
  }))
);
}