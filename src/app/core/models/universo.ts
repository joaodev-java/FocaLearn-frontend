export interface Subtopico {
  id: string;
  titulo: string;
  acertos: number;
  tentativas: number; // 0 = ainda não explorado
}

export interface Assunto {
  id: string;
  titulo: string;
  subtopicos: Subtopico[];
}

export function explorado(s: Subtopico): boolean {
  return s.tentativas > 0;
}

export function taxaDoSubtopico(s: Subtopico): number {
  return s.tentativas > 0 ? s.acertos / s.tentativas : 0;
}

export function taxaDoAssunto(a: Assunto): number {
  const tentativas = a.subtopicos.reduce((t, s) => t + s.tentativas, 0);
  const acertos = a.subtopicos.reduce((t, s) => t + s.acertos, 0);
  return tentativas > 0 ? acertos / tentativas : 0;
}