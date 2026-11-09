import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { Desafio } from '../../core/services/assistant';
import { QuestaoOpcoes } from '../questao-opcoes/questao-opcoes';
import { OrdenarCodigo } from '../ordenar-codigo/ordenar-codigo';
import { CacarBug } from '../cacar-bug/cacar-bug';
import { CentralInvestigacao } from '../central-investigacao/central-investigacao';
import { RankingService } from '../../core/services/rankingService';
import { formatarTempo } from '../../core/models/ranking';
import { normalizar } from '../../core/models/desafio-util';
import { TrilhaService } from '../../core/services/trilha.service';
import { DicasService } from '../../core/services/dicas.service';

@Component({
  selector: 'app-sessao',
  imports: [QuestaoOpcoes, OrdenarCodigo, CacarBug, CentralInvestigacao],
  templateUrl: './sessao.html',
  styleUrl: './sessao.css',
})
export class Sessao implements OnInit, OnDestroy {
  readonly rotuloNivel = { facil: 'Fácil', medio: 'Médio', dificil: 'Difícil' };
  FASES = 0; // total de fases do módulo atual

  // Trilha e módulo
  assunto = '';
  trilha = '';
  tituloModulo = '';
  moduloIdx = 0;
  revisao = false;          // módulo já concluído: joga de novo sem pontuar
  moduloConcluido = false;  // preenchido ao fim da sessão
  haProximoModulo = false;  // preenchido ao fim da sessão

  // Sessão: só as fases pendentes do módulo (ou as 5, em revisão)
  private fila: { fase: number; desafio: Desafio }[] = [];
  desafios: Desafio[] = [];
  desafio!: Desafio;
  carregando = false;
  erro = '';

  indice = 0;
  acertos = 0;
  fim = false;
  confirmandoSaida = false;

  pontos: number = 0;
  tempoSeg: number = 0;

  readonly LIMITE_POR_DESAFIO = 120; // segundos

  mostrarTempo = this.lerPreferencia();
  private noDesafio = 0;
  private relogio: ReturnType<typeof setInterval> | null = null;
  private rotaSub?: Subscription;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private ranking: RankingService,
    private trilhaService: TrilhaService,
    private dicas: DicasService,
  ) {}

  ngOnInit() {
    this.relogio = setInterval(() => this.tick(), 1000);

    // escuta o parâmetro: ao ir do módulo 1 para o 2, o Angular reaproveita o componente
    this.rotaSub = this.route.paramMap.subscribe((p) => {
      this.moduloIdx = Number(p.get('n')) - 1;
      if (!this.carregar()) this.irParaDesafios();
    });
  }

  ngOnDestroy() {
    if (this.relogio) clearInterval(this.relogio);
    this.rotaSub?.unsubscribe();
  }

  /** Monta a sessão do módulo. Devolve false se não puder abrir (sem trilha, módulo inexistente ou bloqueado). */
  carregar(somenteFases?: number[]): boolean {
    const t = this.trilhaService.trilha();
    const modulo = t?.modulos[this.moduloIdx];
    const status = this.trilhaService.statusDoModulo(this.moduloIdx);
    if (!t || !modulo || status === null || status === 'bloqueado') return false;

    this.assunto = t.assunto;
    this.trilha = t.titulo;
    this.tituloModulo = modulo.titulo;

    const escolhidas = somenteFases ?? this.trilhaService.fasesPendentes(this.moduloIdx);
    // sem fases pendentes (ou refazendo erradas) é revisão: não entra no ranking
    this.revisao = !!somenteFases || escolhidas.length === 0;
    const fases = escolhidas.length ? escolhidas : modulo.desafios.map((_, k) => k);
    this.FASES = modulo.desafios.length;

    this.fila = fases.map((fase) => ({ fase, desafio: normalizar(modulo.desafios[fase] as Desafio) }));
    this.desafios = this.fila.map((f) => f.desafio);

    this.pontos = 0;
    this.tempoSeg = 0;
    this.noDesafio = 0;
    this.indice = 0;
    this.acertos = 0;
    this.fim = false;
    this.moduloConcluido = false;
    this.haProximoModulo = false;
    this.confirmandoSaida = false;
    this.erro = '';
    this.carregando = false;

    // avisa o tipo da primeira fase, para abrir a dica automaticamente
    this.avisarTipo();

    return true;
  }

  get atual(): Desafio { return this.desafios[this.indice]; }
  get total() { return this.desafios.length; }
  get ultimo() { return this.indice + 1 >= this.total; }
  get progresso() { return this.fim ? 100 : (this.indice / Math.max(this.total, 1)) * 100; }
  get tempoFormatado() { return formatarTempo(this.tempoSeg); }

  /** Posição da fase dentro do módulo (1 a 5), para o cabeçalho "Desafio X de 5". */
  get faseAtual() { return (this.fila[this.indice]?.fase ?? 0) + 1; }
  get numeroModulo() { return this.moduloIdx + 1; }

  aoConcluir(acertou: boolean) {
    if (acertou) this.acertos++;
    // responder já conclui a fase (é isso que destrava o próximo módulo);
    // só acertar dá a estrela
    this.trilhaService.registrarResposta(this.moduloIdx, this.fila[this.indice].fase, acertou);
    if (this.ultimo) {
      this.finalizar();
      return;
    }
    this.indice++;
    this.avisarTipo();
    this.noDesafio = 0;
  }

  private get ativo(): boolean {
    return this.desafios.length > 0 && !this.carregando && !this.erro 
      && !this.fim 
        && !this.confirmandoSaida 
          && this.dicas.atual() === null;
  }

  private tick() {
    if (!this.ativo || document.hidden) return;
    if (this.noDesafio >= this.LIMITE_POR_DESAFIO) return;
    this.noDesafio++;
    this.tempoSeg++;
  }

  private avisarTipo() {
      this.dicas.mostrarSePrimeira(this.atual?.tipo);
    }
  abrirAjuda() {
    this.dicas.abrir(this.atual?.tipo);
  }

  alternarTempo() {
    this.mostrarTempo = !this.mostrarTempo;
    try { localStorage.setItem('focalearn-mostrar-tempo', String(this.mostrarTempo)); } catch { /* sem armazenamento */ }
  }

  private lerPreferencia(): boolean {
    try { return localStorage.getItem('focalearn-mostrar-tempo') !== 'false'; } catch { return true; }
  }

  private finalizar() {
    if (!this.revisao) {
      const s = this.ranking.registrar({
        assunto: this.assunto,
        nome: `${this.trilha || this.assunto} · ${this.tituloModulo}`,
        acertos: this.acertos,
        total: this.total,
        tempoSeg: this.tempoSeg,
      });
      this.pontos = s.pontos;
    }

    const total = this.trilhaService.trilha()?.modulos.length ?? 0;
    this.moduloConcluido = this.trilhaService.statusDoModulo(this.moduloIdx) === 'concluido';
    this.haProximoModulo = this.moduloConcluido && this.moduloIdx + 1 < total;
    this.fim = true; // o relógio para sozinho, porque "ativo" passa a ser falso
  }

  /** Fases deste módulo que foram respondidas, mas erradas. */
  get qtdErradas(): number {
    return this.trilhaService.fasesErradas(this.moduloIdx).length;
  }

  /** Refaz só as que errou, para ganhar as estrelas. O módulo já está concluído. */
  refazerErradas() {
    const erradas = this.trilhaService.fasesErradas(this.moduloIdx);
    if (erradas.length) this.carregar(erradas);
  }

  irParaProximoModulo() {
    // ATENÇÃO: ajuste o caminho para a rota real da Sessão
    this.router.navigate(['/app/sessao', this.moduloIdx + 2]);
  }

  verUniverso() { this.router.navigate(['/app/galaxia']); }

  sair() {
    if (this.indice > 0 && !this.fim) this.confirmandoSaida = true;
    else this.irParaDesafios();
  }

  cancelarSaida() { this.confirmandoSaida = false; }

  irParaDesafios() {
    this.router.navigate(['/app/desafios'], { queryParams: { assunto: this.assunto } });
  }
}