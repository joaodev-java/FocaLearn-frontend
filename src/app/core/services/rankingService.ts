import { Injectable, inject, computed, signal } from '@angular/core';
import {JogadorService} from './jogadorService';
import { LinhaRanking, SessaoConcluida, calcularPontos, chaveDe } from '../models/ranking';

const STORAGE = 'focalearn-sessoes';


const NOMES: Record<string, string> = {
  java: 'Java', python: 'Python', 'spring-boot': 'Spring Boot', postgresql: 'PostgreSQL',
};



interface Pessoa { apelido: string; voce: boolean; sessoes: SessaoConcluida[]; }

function deExemplo(chave: string, [acertos, total, tempoSeg]: [number, number, number]): SessaoConcluida {
  return {
    assuntoChave: chave, assuntoNome: NOMES[chave] ?? chave, acertos, total, tempoSeg,
    pontos: calcularPontos(acertos, total, tempoSeg), semErros: acertos === total, data: '',
  };
}

// Melhor sessão de cada assunto: mais pontos, e no empate o menor tempo.
function melhoresPor(sessoes: SessaoConcluida[]): Map<string, SessaoConcluida> {
  const mapa = new Map<string, SessaoConcluida>();
  for (const s of sessoes) {
    const atual = mapa.get(s.assuntoChave);
    if (!atual || s.pontos > atual.pontos || (s.pontos === atual.pontos && s.tempoSeg < atual.tempoSeg)) {
      mapa.set(s.assuntoChave, s);
    }
  }
  return mapa;
}

@Injectable({ providedIn: 'root' })
export class RankingService {
  private minhas = signal<SessaoConcluida[]>(this.carregar());
  private jogador = inject(JogadorService);



  readonly ultima = computed(() => {
  const l = this.minhas();
  return l.length ? l[l.length - 1] : null;
  });

  limpar() {
    this.minhas.set([]);
    try {
      localStorage.removeItem(STORAGE);
      localStorage.removeItem('focalearn-revisao');
    } catch { /* sem armazenamento */ }
}

  private pessoas = computed<Pessoa[]>(() => [
  { apelido: this.jogador.nick() || 'Você', voce: true, sessoes: this.minhas() },
  ]);

  // Sistemas do universo do aluno: um por assunto, do melhor para o pior.
  readonly meusSistemas = computed(() =>
    [...melhoresPor(this.minhas()).values()].sort((a, b) => b.pontos - a.pontos)
  );

  // Todos os assuntos que aparecem no ranking.
  readonly assuntos = computed(() => {
    const mapa = new Map<string, string>();
    for (const p of this.pessoas()) for (const s of p.sessoes) mapa.set(s.assuntoChave, s.assuntoNome);
    return [...mapa].map(([chave, nome]) => ({ chave, nome }));
  });

  registrar(r: { assunto: string; nome: string; acertos: number; total: number; tempoSeg: number }): SessaoConcluida {
    const sessao: SessaoConcluida = {
      assuntoChave: chaveDe(r.assunto), assuntoNome: r.nome || r.assunto,
      acertos: r.acertos, total: r.total, tempoSeg: r.tempoSeg,
      pontos: calcularPontos(r.acertos, r.total, r.tempoSeg),
      semErros: r.total > 0 && r.acertos === r.total, data: new Date().toISOString(),
      busca: r.assunto,
    };
    this.minhas.update((l) => [...l, sessao]);
    this.salvar();
    return sessao;
  }

  // escopo: 'geral' (soma das melhores sessões) ou a chave de um assunto.
  ranking(escopo: string, limite = 20): LinhaRanking[] {
    const linhas = this.pessoas()
      .map((p) => {
        const todas = [...melhoresPor(p.sessoes).values()];
        const alvo = escopo === 'geral' ? todas : todas.filter((s) => s.assuntoChave === escopo);
        return {
          apelido: p.apelido, voce: p.voce, n: alvo.length,
          pontos: alvo.reduce((t, s) => t + s.pontos, 0),
          tempoSeg: alvo.reduce((t, s) => t + s.tempoSeg, 0),
          semErros: alvo.length > 0 && alvo.every((s) => s.semErros),
        };
      })
      .filter((l) => l.n > 0)
      .sort((a, b) => b.pontos - a.pontos || a.tempoSeg - b.tempoSeg)
      .map((l, i): LinhaRanking => ({
        posicao: i + 1, apelido: l.apelido, pontos: l.pontos,
        tempoSeg: l.tempoSeg, semErros: l.semErros, voce: l.voce,
      }));

    const topo = linhas.slice(0, limite);
    const eu = linhas.find((l) => l.voce);
    return eu && !topo.includes(eu) ? [...topo, eu] : topo; // você aparece mesmo fora do topo
  }

  private carregar(): SessaoConcluida[] {
    try { return JSON.parse(localStorage.getItem(STORAGE) ?? '[]'); } catch { return []; }
  }

  private salvar() {
    try { localStorage.setItem(STORAGE, JSON.stringify(this.minhas())); } catch { /* sem armazenamento */ }
  }
}