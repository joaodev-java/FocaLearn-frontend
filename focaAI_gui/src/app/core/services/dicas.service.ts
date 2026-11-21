import { Injectable, signal } from '@angular/core';

export type ContextoDica =
  | 'desafios'
  | 'escolha'
  | 'complete'
  | 'ordenar'
  | 'bug'
  | 'central-investigacao';

export interface Dica {
  titulo: string;
  passos: string[];
}

// AJUSTE os textos conforme o que cada tela realmente faz
export const DICAS: Record<ContextoDica, Dica> = {
  desafios: {
    titulo: 'Como funcionam os módulos',
    passos: [
      'Cada módulo reúne desafios do mesmo nível, do fácil ao difícil.',
      'Responda todas as fases do módulo, acertando ou errando, para liberar o próximo.',
      'As estrelas mostram quantas fases você acertou. Depois dá para refazer as que errou.',
    ],
  },
  escolha: {
    titulo: 'Múltipla escolha',
    passos: [
      'Leia a pergunta, e o código quando houver.',
      'Escolha a alternativa que você acha correta.',
      'Se travar, peça uma dica antes de responder.',
    ],
  },
  complete: {
    titulo: 'Complete o código',
    passos: [
      'O código tem uma lacuna marcada com ___.',
      'Escolha a opção que faz o código funcionar como o enunciado pede.',
      'Pense no que o programa precisa fazer exatamente naquele ponto.',
    ],
  },
  ordenar: {
    titulo: 'Ordene o código',
    passos: [
      'As linhas embaralhadas ficam em "Linhas disponíveis".',
      'Monte a sequência correta em "Sua solução": cada linha depende da anterior.',
      'Use "Limpar" para recomeçar, "Pedir dica" se travar e "Verificar" para conferir.',
    ],
  },
  bug: {
    titulo: 'Cace o bug',
    passos: [
      'Leia o código com atenção: exatamente uma linha tem um erro.',
      'Marque a linha com o problema.',
      'Depois escolha a correção certa entre as opções.',
    ],
  },
  'central-investigacao': {
    titulo: 'Central de investigação',
    passos: [
      'Um incidente aconteceu e você precisa descobrir a causa.',
      'Abra as pistas (logs, código, configurações). Nem todas importam: algumas são só despiste.',
      'Escolha a hipótese que explica o conjunto das evidências.',
    ],
  },
};

const CHAVE_VISTAS = 'focalearn:dicas-vistas';
const CHAVE_OFF = 'focalearn:dicas-off';

@Injectable({ providedIn: 'root' })
export class DicasService {
  /** Contexto da dica aberta agora (null = nenhuma). O modal e a Sessão leem isto. */
  readonly atual = signal<ContextoDica | null>(null);

  private vistas = new Set<string>(this.ler<string[]>(CHAVE_VISTAS) ?? []);
  private desligadas = this.ler<boolean>(CHAVE_OFF) ?? false;

  /** Abre a dica só na primeira vez (e se o aluno não desligou as dicas). */
  mostrarSePrimeira(contexto: string | undefined): void {
    if (!contexto || !(contexto in DICAS)) return;
    if (this.desligadas || this.vistas.has(contexto)) return;
    if (this.atual() !== null) return; // já tem uma aberta: esta aparece na próxima vez
    this.atual.set(contexto as ContextoDica);
  }

  /** Abre manualmente (botão "?"), mesmo que já tenha sido vista ou as dicas estejam desligadas. */
  abrir(contexto: string | undefined): void {
    if (!contexto || !(contexto in DICAS)) return;
    this.atual.set(contexto as ContextoDica);
  }

  fechar(naoMostrarMais = false): void {
    const c = this.atual();
    if (c) this.vistas.add(c);
    if (naoMostrarMais) this.desligadas = true;
    this.salvar();
    this.atual.set(null);
  }

  /** Para a tela de Configurações e para o ?novo=1: todas voltam a aparecer. */
  resetar(): void {
    this.vistas.clear();
    this.desligadas = false;
    this.salvar();
    this.atual.set(null);
  }

  private salvar(): void {
    try {
      localStorage.setItem(CHAVE_VISTAS, JSON.stringify([...this.vistas]));
      localStorage.setItem(CHAVE_OFF, JSON.stringify(this.desligadas));
    } catch {}
  }

  private ler<T>(chave: string): T | null {
    try {
      const bruto = localStorage.getItem(chave);
      return bruto ? (JSON.parse(bruto) as T) : null;
    } catch {
      return null;
    }
  }
}