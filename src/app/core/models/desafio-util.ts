// Salve em: core/models/desafio-util.ts
import type { Desafio, Dificuldade, TipoDesafio } from '../services/assistant';

export const NIVEIS: Dificuldade[] = ['facil', 'medio', 'dificil'];
export const SUPORTADOS: TipoDesafio[] = ['escolha', 'complete', 'ordenar', 'bug', 'central-investigacao'];

export function motivoInvalido(d: Desafio): string | null {
  if (!SUPORTADOS.includes(d.tipo)) return 'tipo não suportado: ' + d.tipo;
  if (!NIVEIS.includes(d.dificuldade)) return 'dificuldade fora de facil/medio/dificil: ' + d.dificuldade;

  if (d.tipo === 'ordenar') {
    return Array.isArray(d.linhas) && d.linhas.length >= 3 ? null : 'ordenar sem linhas';
  }

  if (d.tipo === 'bug') {
    const i = d.linhaComBug ?? -1;
    if (!Array.isArray(d.linhas) || d.linhas.length < 4) return 'bug sem linhas';
    if (!Number.isInteger(i) || i < 0 || i >= d.linhas.length) return 'linhaComBug inválido';
    if (!d.correcao || !Array.isArray(d.erradas) || d.erradas.length < 2) return 'bug sem correcao/erradas';
    return null;
  }

  if (d.tipo === 'central-investigacao') {
    const c = Number(d.correta);
    if (!Array.isArray(d.pistas) || d.pistas.length < 2) return 'central sem pistas';
    if (!Array.isArray(d.causas) || d.causas.length < 2) return 'central sem causas';
    if (!Number.isInteger(c) || c < 0 || c >= d.causas.length) return 'central com correta inválida';
    return null;
  }

  // escolha e complete
  const c = Number(d.correta);
  if (!Array.isArray(d.opcoes) || d.opcoes.length < 2) return 'sem opcoes';
  if (!Number.isInteger(c) || c < 0 || c >= d.opcoes.length) return 'correta inválida: ' + d.correta;
  return null;
}

export function limpar(d: Desafio): Desafio {
  const t = (s?: string) => s?.replace(/\\n/g, '\n').replace(/\\t/g, '    ');
  return {
    ...d,
    codigo: t(d.codigo),
    linhas: d.linhas?.map((l) => t(l) ?? l),
    correcao: t(d.correcao),
    erradas: d.erradas?.map((e) => t(e) ?? e),
  };
}

/** Padroniza um desafio vindo da IA (pergunta/enunciado e quebras de linha). */
export function normalizar(d: Desafio): Desafio {
  return limpar({ ...d, pergunta: d.pergunta ?? d.enunciado ?? '' });
}