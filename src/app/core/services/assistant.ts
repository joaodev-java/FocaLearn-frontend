
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import {
  Observable,
  finalize,
  map,
  of,
  shareReplay,
  timeout,
  tap
} from 'rxjs';

import { motivoInvalido, normalizar } from '../models/desafio-util';
import { Trilha, TrilhaService } from './trilha.service';
import { environment } from '../../../environments/environment';

interface RespostaDto {
  resposta: string;
}

export type Dificuldade = 'facil' | 'medio' | 'dificil';

export type TipoDesafio =
  | 'escolha'
  | 'complete'
  | 'ordenar'
  | 'bug'
  | 'central-investigacao';

export interface Pista {
  id: string;
  nome: string;
  tipo: 'log' | 'codigo' | 'config' | 'texto';
  conteudo: string;
  relevante: boolean;
}

export interface Desafio {
  tipo: TipoDesafio;
  titulo: string;
  dificuldade: Dificuldade;

  pergunta?: string;
  enunciado?: string;
  codigo?: string;
  opcoes?: string[];
  correta?: number;
  linhas?: string[];
  linhaComBug?: number;

  dica: string;
  explicacao: string;

  exemplo?: string;
  correcao?: string;
  erradas?: string[];

  pistas?: Pista[];
  causas?: string[];
}

const ETAPAS: {
  tipo: TipoDesafio;
  rota: string;
  rotulo: string;
}[] = [
  {
    tipo: 'escolha',
    rota: '/app/escolha',
    rotulo: 'múltipla escolha'
  },
  {
    tipo: 'complete',
    rota: '/app/complete',
    rotulo: 'complete'
  },
  {
    tipo: 'ordenar',
    rota: '/app/ordenar-codigo',
    rotulo: 'ordenar código'
  },
  {
    tipo: 'bug',
    rota: '/app/descubra-bug',
    rotulo: 'descubra o bug'
  },
  {
    tipo: 'central-investigacao',
    rota: '/app/central-investigacao',
    rotulo: 'central de investigação'
  }
];

export interface ModuloInfo {
  titulo: string;
  descricao: string;
}

export interface DesafiosResposta {
  trilha: string;
  modulos?: ModuloInfo[];
  desafios: Desafio[];
}

@Injectable({
  providedIn: 'root'
})
export class Assistant {

  private readonly urlComplete =
    'http://localhost:8080/assistant/desafios/complete';

  private readonly urlDesafiosRender =
    `${environment.apiUrl}/assistant/desafios`;


  private readonly urlDesafiosLocal =
    'http://localhost:8080/assistant/desafios';
  

  private cache = new Map<string, Observable<DesafiosResposta>>();

  // Evita duas gerações simultâneas do mesmo assunto.
  private emAndamento?: {
    chave: string;
    obs: Observable<Trilha>;
  };

  constructor(
    private http: HttpClient,
    private trilhaSrv: TrilhaService
  ) {}

  /**
   * Retorna a próxima etapa disponível na trilha.
   */
  proximaEtapa(
    desafios: Desafio[],
    atual: TipoDesafio
  ) {
    const i = ETAPAS.findIndex(e => e.tipo === atual);

    return (
      ETAPAS.slice(i + 1).find(e =>
        desafios.some(d => d.tipo === e.tipo)
      ) ?? null
    );
  }
  trilhaDe(assunto: string): Observable<DesafiosResposta> {

  const chave = assunto.trim().toLowerCase();

  if (!this.cache.has(chave)) {

    const obs = this.gerarDesafios(assunto).pipe(
      shareReplay(1)
    );

    this.cache.set(chave, obs);
  }

  return this.cache.get(chave)!;
}

  /**
   * Carrega uma trilha em 3 módulos de 5 desafios.
   */
  carregarTrilha(assunto: string): Observable<Trilha> {
    const chave = assunto.trim().toLowerCase();
 
    const salva = this.trilhaSrv
      .trilhas()
      .find((t) => t.assunto.trim().toLowerCase() === chave);

    if (salva) {
      this.trilhaSrv.selecionar(salva.id);
      return of(salva);
    }
 
    if (this.emAndamento?.chave === chave) {
      return this.emAndamento.obs;
    }
 
    const obs = this.gerarDesafios(assunto).pipe(
      map((resposta) => {
        const desafios = (resposta.desafios ?? [])
          .map(normalizar)
          .filter((d) => motivoInvalido(d) === null);
        return this.trilhaSrv.criar(assunto, { ...resposta, desafios });
      }),
      finalize(() => (this.emAndamento = undefined)),
      shareReplay(1)
    );
    this.emAndamento = { chave, obs };
    return obs;
  }

  /**
   * Solicita os desafios ao backend.
   */
  gerarDesafios(assunto: string): Observable<DesafiosResposta> {

    const body = new HttpParams()
      .set('assunto', assunto);

    return this.http
      .post<DesafiosResposta>(this.urlDesafiosRender, body)
      .pipe(
        timeout(90000),

        tap(resposta => {
          console.log('[Assistant] HTTP respondeu:', resposta);

          if (!resposta) {
            console.error('[Assistant] Resposta vazia do backend.');
            return;
          }

          if (!Array.isArray(resposta.desafios)) {
            console.error(
              '[Assistant] A propriedade desafios não é um array:',
              resposta.desafios
            );
          }
        })
      );
  }

  /**
   * Envia uma pergunta ao assistente.
   */
  perguntar(
    prompt: string,
    message: string
  ): Observable<string> {

    const body = new HttpParams()
      .set('prompt', prompt)
      .set('message', message);

    return this.http
      .post<RespostaDto>(this.urlDesafiosRender, body)
      .pipe(
        timeout(90000),
        map(r => r.resposta)
      );
  }

  /**
   * Gera desafios específicos do tipo complete.
   */
  gerarComplete(
    assunto: string
  ): Observable<DesafioComplete[]> {

    const body = new HttpParams()
      .set('assunto', assunto);

    return this.http
      .post<{ desafios: DesafioComplete[] }>(
        this.urlComplete,
        body
      )
      .pipe(
        timeout(90000),
        map(r => r.desafios)
      );
  }
}

export interface DesafioComplete {
  nivel: 'facil' | 'medio' | 'dificil';
  linguagem: string;
  enunciado: string;
  codigo: string;
  opcoes: string[];
  correta: number;
  explicacao: string;
  exemplo: string;
}
