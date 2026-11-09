import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Desafio } from '../../core/services/assistant'; // use o mesmo caminho dos outros

type Fase = 'linha' | 'correcao' | 'feedback';
interface Opcao { texto: string; correta: boolean; }

@Component({
  selector: 'app-cacar-bug',
  imports: [],
  templateUrl: './cacar-bug.html',
  styleUrl: './cacar-bug.css',
})
export class CacarBug {
  readonly letras = ['A', 'B', 'C'];

  d!: Desafio;
  fase: Fase = 'linha';
  opcoes: Opcao[] = [];
  linhaEscolhida: number | null = null;
  opcaoEscolhida: number | null = null;
  acertouLinha = false;
  acertou = false;
  dicaAberta = false;

  @Input() ultimo = false;
  @Output() concluido = new EventEmitter<boolean>();

  @Input({ required: true }) set desafio(v: Desafio) {
    this.d = v;
    this.fase = 'linha';
    this.linhaEscolhida = null;
    this.opcaoEscolhida = null;
    this.acertouLinha = false;
    this.acertou = false;
    this.dicaAberta = false;
    this.opcoes = this.embaralhar([
      { texto: (v.correcao ?? '').trim(), correta: true },
      ...(v.erradas ?? []).slice(0, 2).map((t) => ({ texto: t.trim(), correta: false })),
    ]);
  }

  get linhaBug() { return this.d.linhaComBug ?? 0; }

  get instrucao(): string {
    if (this.fase === 'linha') return 'Passo 1 de 2: toque na linha que contém o erro.';
    if (this.fase === 'correcao') return `Passo 2 de 2: como corrigir a linha ${this.linhaBug + 1}?`;
    return '';
  }

  // Depois de acertar tudo, mostra o código já corrigido, mantendo a indentação.
  get exibidas(): string[] {
    const linhas = this.d.linhas ?? [];
    if (this.fase !== 'feedback' || !this.acertou) return linhas;
    const original = linhas[this.linhaBug] ?? '';
    const recuo = original.match(/^\s*/)?.[0] ?? '';
    return linhas.map((l, i) => (i === this.linhaBug ? recuo + (this.d.correcao ?? '').trim() : l));
  }

  get gabarito(): string { return (this.d.correcao ?? '').trim(); }

  escolherLinha(i: number) {
    if (this.fase === 'linha') this.linhaEscolhida = i;
  }

  confirmarLinha() {
    if (this.linhaEscolhida === null) return;
    this.acertouLinha = this.linhaEscolhida === this.linhaBug;
    // errou a linha: não há o que corrigir, vai direto ao resultado
    this.fase = this.acertouLinha ? 'correcao' : 'feedback';
  }

  escolherOpcao(i: number) {
    if (this.fase === 'correcao') this.opcaoEscolhida = i;
  }

  verificar() {
    if (this.opcaoEscolhida === null) return;
    this.acertou = this.opcoes[this.opcaoEscolhida].correta;
    this.fase = 'feedback';
  }

  continuar() { this.concluido.emit(this.acertou); }

  private embaralhar(lista: Opcao[]): Opcao[] {
    for (let i = lista.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [lista[i], lista[j]] = [lista[j], lista[i]];
    }
    return lista;
  }
}