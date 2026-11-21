export interface SessaoConcluida {
  assuntoChave: string;
  assuntoNome: string;
  busca?: string;   
  acertos: number;
  total: number;
  tempoSeg: number;
  pontos: number;
  semErros: boolean;
  data: string;
}

export interface LinhaRanking {
  posicao: number;
  apelido: string;
  pontos: number;
  tempoSeg: number;
  semErros: boolean;
  voce: boolean;
}

// "Spring Boot" e " spring  boot " viram a mesma chave: "spring-boot"
export function chaveDe(assunto: string): string {
  return assunto
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

// Precisão 70 + velocidade 20 + sem erros 10. A velocidade vale pouco de propósito.
export function calcularPontos(acertos: number, total: number, tempoSeg: number): number {
  if (total <= 0) return 0;
  const precisao = 70 * (acertos / total);
  const ref = 30 * total;
  const limite = 60 * total;
  const velocidade =
    tempoSeg <= ref ? 20 : tempoSeg >= limite ? 0 : (20 * (limite - tempoSeg)) / (limite - ref);
  const semErros = acertos === total ? 10 : 0;
  return Math.round(precisao + velocidade + semErros);
}

export function formatarTempo(seg: number): string {
  const m = Math.floor(seg / 60);
  const s = Math.round(seg % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}