import { Injectable, computed, inject, signal } from '@angular/core';
import type { Desafio } from './assistant';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';

export type StatusModulo = 'ativo' | 'concluido' | 'bloqueado';

export interface ModuloTrilha {
  titulo: string;
  descricao: string;
  desafios: Desafio[]; // os desafios deste módulo (a quantidade pode variar)
}

export interface Trilha {
  id: string;
  assunto: string;
  titulo: string;
  modulos: ModuloTrilha[];
}

/** O que a tela de Desafios consome. */
export interface ModuloView {
  id: number; // posição do módulo, começando em 1
  titulo: string;
  descricao?: string;
  status: StatusModulo;
  respondidas: number;  // fases jogadas (acertando ou errando): define a conclusão
  estrelas: number;     // fases acertadas: é o desempenho
  maxEstrelas: number;  // total de fases do módulo
  imagemUrl: string;
}

/** Mínimo de desafios válidos para montar a trilha (o mesmo valor do backend). */
export const MINIMO_DESAFIOS = 9;

/** Mantido só por compatibilidade; a quantidade real vem de cada módulo. */
export const FASES_POR_MODULO = 5;

// Chave de cada fase = módulo * PASSO + fase. Não depende de ter 5 por módulo.
const PASSO = 100;

const NIVEIS = ['facil', 'medio', 'dificil'];

// AJUSTE para os caminhos reais das suas ilhas
const IMAGENS_ILHA = [
  'assets/images/ilha-1.png',
  'assets/images/ilha-2.png',
  'assets/images/ilha-3.png',
];

const CHAVE_TRILHAS = 'focalearn:trilhas';
const CHAVE_ATIVA = 'focalearn:trilha-ativa';
const CHAVE_FEITOS = 'focalearn:feitos-v2';
const CHAVE_ACERTOS = 'focalearn:acertos-v2';

// id da trilha/ chave das fases
type Progresso = Record<string, number[]>; 

@Injectable({ providedIn: 'root' })
export class TrilhaService {

  private http = inject(HttpClient);
  
  readonly trilhas = signal<Trilha[]>(this.ler<Trilha[]>(CHAVE_TRILHAS) ?? []);

  private readonly ativaId = signal<string | null>(this.ler<string>(CHAVE_ATIVA));
  private readonly feitosPorTrilha = signal<Progresso>(this.ler<Progresso>(CHAVE_FEITOS) ?? {});
  private readonly acertosPorTrilha = signal<Progresso>(this.ler<Progresso>(CHAVE_ACERTOS) ?? {});

  readonly trilha = computed<Trilha | null>(
    () => this.trilhas().find((t) => t.id === this.ativaId()) ?? this.trilhas()[0] ?? null
  );

  private readonly feitos = computed(() => this.feitosPorTrilha()[this.trilha()?.id ?? ''] ?? []);
  private readonly acertos = computed(() => this.acertosPorTrilha()[this.trilha()?.id ?? ''] ?? []);

  

  carregarDaApi(): Observable<Trilha | null> {
  return this.http.get<any[]>(`${environment.apiUrl}/trilha`).pipe(
    map((lista) => {
      const item = lista[0];
      const jaExiste = this.trilhas().some((t) => t.titulo === item.titulo);
      return jaExiste ? null : this.criar(item.titulo, item);
    })
  );
}

  /**
   * Tudo é derivado do que o aluno respondeu:
   * - módulo concluído = todas as fases respondidas (mesmo com erros);
   * - o primeiro módulo não concluído é 'ativo' e os seguintes ficam 'bloqueado';
   * - estrelas = só as fases acertadas.
   */
  readonly modulos = computed<ModuloView[]>(() => {
  const t = this.trilha();
  return t ? this.modulosDe(t) : [];
});
  
  constructor() {
    // migra a trilha única antiga, se existir
    const antiga = this.ler<Trilha>('focalearn:trilha');
    if (antiga && this.trilhas().length === 0) {
      this.trilhas.set([antiga]);
      this.ativaId.set(antiga.id);
      this.feitosPorTrilha.set({ [antiga.id]: this.ler<number[]>('focalearn:feitos') ?? [] });
      this.acertosPorTrilha.set({ [antiga.id]: this.ler<number[]>('focalearn:acertos') ?? [] });
      this.salvar();
      try {
        ['focalearn:trilha', 'focalearn:feitos', 'focalearn:acertos'].forEach((k) =>
          localStorage.removeItem(k)
        );
      } catch {}
    }
  }

  modulosDe(t: Trilha): ModuloView[] {
    const feitos = new Set(this.feitosPorTrilha()[t.id] ?? []);
    const acertos = new Set(this.acertosPorTrilha()[t.id] ?? []);
    let achouAtivo = false;

    return t.modulos.map((m, i) => {
      const respondidas = m.desafios.filter((_, f) => feitos.has(i * PASSO + f)).length;
      const estrelas = m.desafios.filter((_, f) => acertos.has(i * PASSO + f)).length;

      let status: StatusModulo;
      if (respondidas === m.desafios.length) status = 'concluido';
      else if (!achouAtivo) { status = 'ativo'; achouAtivo = true; }
      else status = 'bloqueado';

      return {
        id: i + 1,
        titulo: m.titulo,
        descricao: m.descricao,
        status,
        respondidas,
        estrelas,
        maxEstrelas: m.desafios.length,
        imagemUrl: IMAGENS_ILHA[i % IMAGENS_ILHA.length],
      };
    });
  }

  selecionar(id: string): void {
    if (this.trilhas().some((t) => t.id === id)) {
      this.ativaId.set(id);
      this.salvar();
    }
  }

  /**
   * Monta a trilha com os desafios que vieram (mínimo MINIMO_DESAFIOS).
   * Os módulos são formados pela dificuldade de cada desafio: fácil, médio e difícil.
   * Se algum nível ficar vazio, o módulo é omitido.
   */
  criar(assunto: string, resposta: any): Trilha {
    const lista: Desafio[] = Array.isArray(resposta?.desafios) ? resposta.desafios : [];
    if (lista.length < MINIMO_DESAFIOS) {
      throw new Error(`A resposta veio com ${lista.length} desafios; o mínimo é ${MINIMO_DESAFIOS}.`);
    }

    const infos = resposta?.modulos;
    let grupos: Desafio[][] = NIVEIS.map((n) => lista.filter((d) => d.dificuldade === n));

    // se a IA não separou por dificuldade, divide em 3 partes na ordem recebida
    if (grupos.filter((g) => g.length > 0).length < 2) {
      const t = Math.ceil(lista.length / 3);
      grupos = [lista.slice(0, t), lista.slice(t, 2 * t), lista.slice(2 * t)];
    }

    const modulos: ModuloTrilha[] = grupos
      .map((desafios, i) => ({
        titulo: infos?.[i]?.titulo ?? `Módulo ${i + 1}`,
        descricao: infos?.[i]?.descricao ?? '',
        desafios,
      }))
      .filter((m) => m.desafios.length > 0);

    const trilha: Trilha = {
      id: Date.now().toString(36),
      assunto,
      titulo: resposta?.trilha ?? resposta?.titulo ?? assunto,
      modulos,
    };
    this.trilhas.update((lista) => [...lista, trilha]);
    this.ativaId.set(trilha.id);
    this.salvar();
    return trilha;
  }

  /**
   * Chame ao terminar uma fase, acertando ou errando (módulo e fase começam em 0).
   * Responder já conta para concluir o módulo; só acertar dá a estrela.
   * Refazer e acertar depois adiciona a estrela; nunca remove.
   */
  registrarResposta(modulo: number, fase: number, acertou: boolean): void {
    const id = this.trilha()?.id;
    if (!id) return;
    const chave = modulo * PASSO + fase;

    const adicionar = (p: Progresso): Progresso =>
      (p[id] ?? []).includes(chave) ? p : { ...p, [id]: [...(p[id] ?? []), chave] };

    this.feitosPorTrilha.update(adicionar);
    if (acertou) this.acertosPorTrilha.update(adicionar);
    this.salvar();
  }

  statusDoModulo(modulo: number): StatusModulo | null {
    return this.modulos()[modulo]?.status ?? null;
  }

  /** Primeira fase ainda não respondida; 0 se o módulo já foi concluído. */
  proximaFase(modulo: number): number {
    const pendentes = this.fasesPendentes(modulo);
    return pendentes.length ? pendentes[0] : 0;
  }

  /** Fases ainda não respondidas (índices a partir de 0). */
  fasesPendentes(modulo: number): number[] {
    const t = this.trilha();
    if (!t?.modulos[modulo]) return [];
    const feitos = this.feitos();
    return t.modulos[modulo].desafios
      .map((_, k) => k)
      .filter((k) => !feitos.includes(modulo * PASSO + k));
  }

  /** Fases respondidas que ainda não foram acertadas (para refazer e ganhar a estrela). */
  fasesErradas(modulo: number): number[] {
    const t = this.trilha();
    if (!t?.modulos[modulo]) return [];
    const feitos = this.feitos();
    const acertos = this.acertos();
    return t.modulos[modulo].desafios
      .map((_, k) => k)
      .filter((k) => {
        const chave = modulo * PASSO + k;
        return feitos.includes(chave) && !acertos.includes(chave);
      });
  }

   reiniciar(): void {
    this.trilhas.set([]);
    this.ativaId.set(null);
    this.feitosPorTrilha.set({});
    this.acertosPorTrilha.set({});
    try {
      [CHAVE_TRILHAS, CHAVE_ATIVA, CHAVE_FEITOS, CHAVE_ACERTOS].forEach((k) =>
        localStorage.removeItem(k)
      );
    } catch {}
  }

  private salvar(): void {
    try {
      localStorage.setItem(CHAVE_TRILHAS, JSON.stringify(this.trilhas()));
      localStorage.setItem(CHAVE_ATIVA, JSON.stringify(this.ativaId()));
      localStorage.setItem(CHAVE_FEITOS, JSON.stringify(this.feitosPorTrilha()));
      localStorage.setItem(CHAVE_ACERTOS, JSON.stringify(this.acertosPorTrilha()));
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