import {
  Component, ElementRef, EventEmitter, Input, Output, QueryList, ViewChildren,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Desafio, Pista } from '../../core/services/assistant';

type Fase = 'pergunta' | 'feedback';

@Component({
  selector: 'app-central-investigacao',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './central-investigacao.html',
  styleUrl: './central-investigacao.css',
})
export class CentralInvestigacao {
  readonly letras = ['A', 'B', 'C', 'D'];
  readonly rotuloNivel = { facil: 'Fácil', medio: 'Médio', dificil: 'Difícil' };

  atual!: Desafio;
  fase: Fase = 'pergunta';
  selecionada: number | null = null;
  pistasAbertas = new Set<string>();

  @Input() ultimo = false;
  @Output() concluido = new EventEmitter<boolean>();

  @Input({ required: true }) set desafio(v: Desafio) {
    this.atual = v;
    this.fase = 'pergunta';
    this.selecionada = null;
    this.pistasAbertas = new Set<string>();
  }

  @ViewChildren('suspeito') botoes!: QueryList<ElementRef<HTMLButtonElement>>;

  get nivel(): string { return this.rotuloNivel[this.atual.dificuldade]; }
  get pistas(): Pista[] { return this.atual.pistas ?? []; }
  get causas(): string[] { return this.atual.causas ?? []; }
  get causaCorreta(): string { return this.causas[this.atual.correta ?? 0] ?? ''; }
  get acertou(): boolean { return this.selecionada === this.atual.correta; }
  get totalPistasAbertas(): number { return this.pistasAbertas.size; }

  get totalDespistes(): number {
    return this.pistas.filter((p) => !p.relevante && this.pistasAbertas.has(p.id)).length;
  }

  get estrelas(): number {
    if (!this.acertou) return 0;
    if (this.totalDespistes <= 1) return 3;
    if (this.totalDespistes === 2) return 2;
    return 1;
  }

  get mensagemPontuacao(): string {
    const n = this.totalDespistes;
    if (n === 0) return 'Você não abriu nenhuma pista de despiste.';
    return `Você abriu ${n} pista${n > 1 ? 's' : ''} de despiste.`;
  }

  alternarPista(pista: Pista): void {
    if (this.fase !== 'pergunta') return;
    if (this.pistasAbertas.has(pista.id)) this.pistasAbertas.delete(pista.id);
    else this.pistasAbertas.add(pista.id);
  }

  // Depois de fechar o caso, todas as pistas ficam visíveis para revisão.
  pistaAberta(id: string): boolean {
    return this.fase !== 'pergunta' || this.pistasAbertas.has(id);
  }

  selecionar(i: number): void {
    if (this.fase === 'pergunta') this.selecionada = i;
  }

  mover(evento: KeyboardEvent, i: number): void {
    const total = this.causas.length;
    if (total === 0 || !['ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft'].includes(evento.key)) return;
    evento.preventDefault();
    const dir = evento.key === 'ArrowDown' || evento.key === 'ArrowRight' ? 1 : -1;
    const destino = (i + dir + total) % total;
    this.selecionar(destino);
    this.botoes.get(destino)?.nativeElement.focus();
  }

  confirmar(): void {
    if (this.fase !== 'pergunta' || this.selecionada === null) return;
    this.fase = 'feedback';
  }

  proximoCaso(): void {
    if (this.fase === 'feedback') this.concluido.emit(this.acertou);
  }
}