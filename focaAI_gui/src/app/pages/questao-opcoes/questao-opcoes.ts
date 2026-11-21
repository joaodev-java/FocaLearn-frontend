import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Desafio } from '../../core/services/assistant';

interface Opcao { texto: string; correta: boolean; }

@Component({
  selector: 'app-questao-opcoes',
  imports: [],
  templateUrl: './questao-opcoes.html',
  styleUrl: './questao-opcoes.css',
})
export class QuestaoOpcoes {
  readonly letras = ['A', 'B', 'C', 'D', 'E', 'F'];

  d!: Desafio;
  opcoes: Opcao[] = [];
  selecionada: number | null = null;
  verificado = false;
  dicaAberta = false;
  aviso = '';

  @Output() concluido = new EventEmitter<boolean>();

  @Input({ required: true }) set desafio(v: Desafio) {
    this.d = v;
    // Embaralha as opções: evita o padrão de a certa ser sempre a mais longa ou a primeira.
    this.opcoes = this.embaralhar(
      (v.opcoes ?? []).map((texto, i) => ({ texto, correta: i === v.correta }))
    );
    this.selecionada = null;
    this.verificado = false;
    this.dicaAberta = false;
    this.aviso = '';
  }

  get ehAutocomplete() { return this.d.tipo === 'complete'; }
  get acertou() { return this.selecionada !== null && this.opcoes[this.selecionada].correta; }

  // No autocomplete, a lacuna (___) é preenchida com a opção escolhida.
  get codigoMostrado(): string {
    const escolhida = this.selecionada !== null ? this.opcoes[this.selecionada].texto : '_______';
    return (this.d.codigo ?? '').replace(/_{3,}/, escolhida);
  }

  selecionar(i: number) {
    if (this.verificado) return;
    this.selecionada = i;
    this.aviso = '';
  }

  verificar() {
    if (this.selecionada === null) {
      this.aviso = 'Escolha uma opção primeiro';
      return;
    }
    this.verificado = true;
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