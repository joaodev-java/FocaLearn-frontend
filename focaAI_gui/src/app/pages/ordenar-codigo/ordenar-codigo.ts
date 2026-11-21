import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Desafio } from '../../core/services/assistant'; // use o mesmo caminho do seu Escolha

type Fase = 'pergunta' | 'feedback';

interface Linha {
  id: number;
  texto: string;
}

@Component({
  selector: 'app-ordenar-codigo',
  imports: [],
  templateUrl: './ordenar-codigo.html',
  styleUrl: './ordenar-codigo.css',
})
export class OrdenarCodigo {
  atual!: Desafio;

  // A Sessao diz se este é o último desafio, só para o texto do botão.
  @Input() ultimo = false;
  // Emite true se acertou, false se errou, quando o aluno clica em continuar.
  @Output() concluido = new EventEmitter<boolean>();

  @Input({ required: true }) set desafio(v: Desafio) {
    this.atual = v;
    const linhas = (v.linhas ?? []).map((texto, id) => ({ id, texto }));
    this.disponiveis = this.embaralhar(linhas);
    this.montadas = [];
    this.certas = [];
    this.acertou = false;
    this.fase = 'pergunta';
    this.dicaAberta = false;
  }

  fase: Fase = 'pergunta';
  dicaAberta = false;
  disponiveis: Linha[] = [];
  montadas: Linha[] = [];
  certas: boolean[] = [];
  acertou = false;

  get enunciado(): string {
    return this.atual.pergunta ?? this.atual.enunciado ?? '';
  }

  get todasUsadas() { return this.disponiveis.length === 0; }
  get gabarito(): string { return (this.atual.linhas ?? []).join('\n'); }

  get mensagemFoca(): string {
    if (this.fase === 'feedback') {
      return this.acertou
        ? 'Mandou bem! Vamos para o próximo.'
        : 'Sem pressa, errar faz parte de aprender. Veja a ordem correta.';
    }
    return this.dicaAberta
      ? 'A pista está aí do lado. Agora é com você.'
      : 'Pense no que precisa existir antes de cada linha.';
  }

  adicionar(l: Linha) {
    if (this.fase !== 'pergunta') return;
    this.disponiveis = this.disponiveis.filter((x) => x.id !== l.id);
    this.montadas = [...this.montadas, l];
  }

  remover(l: Linha) {
    if (this.fase !== 'pergunta') return;
    this.montadas = this.montadas.filter((x) => x.id !== l.id);
    this.disponiveis = [...this.disponiveis, l];
  }

  limpar() {
    if (this.fase !== 'pergunta') return;
    this.disponiveis = [...this.disponiveis, ...this.montadas];
    this.montadas = [];
  }

  pedirDica() { this.dicaAberta = true; }

  // Compara o TEXTO de cada linha com o gabarito (linhas repetidas, como "}", não dão erro injusto).
  confirmar() {
    if (!this.todasUsadas) return;
    const gab = this.atual.linhas ?? [];
    this.certas = this.montadas.map((l, i) => l.texto === gab[i]);
    this.acertou = this.certas.length === gab.length && this.certas.every(Boolean);
    this.fase = 'feedback';
  }

  proximo() {
    this.concluido.emit(this.acertou);
  }

  // Garante que a ordem embaralhada seja diferente da correta.
  private embaralhar(linhas: Linha[]): Linha[] {
    const original = linhas.map((l) => l.texto).join('\n');
    const copia = [...linhas];
    for (let t = 0; t < 5; t++) {
      for (let i = copia.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copia[i], copia[j]] = [copia[j], copia[i]];
      }
      if (copia.map((l) => l.texto).join('\n') !== original) break;
    }
    return copia;
  }
}