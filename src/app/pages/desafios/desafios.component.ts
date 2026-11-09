import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Assistant } from '../../core/services/assistant';
import { ModuloView, TrilhaService } from '../../core/services/trilha.service';
import { DicasService } from '../../core/services/dicas.service';

@Component({
  selector: 'app-desafios',
  templateUrl: './desafios.component.html',
  styleUrls: ['./desafios.component.css'],
})
export class DesafiosComponent implements OnInit {
  erro = '';
  carregando = false;
  assuntoPesquisado = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private assistant: Assistant,
    private trilhaSrv: TrilhaService,
    private dicas : DicasService
  ) {}

  // Os módulos vêm do serviço (nada fixo): status e estrelas são calculados lá
  get modulos(): ModuloView[] {
    return this.trilhaSrv.modulos();
  }

  /** Estrelas = fases acertadas. */
  get estrelasTotal(): number {
    return this.modulos.reduce((soma, m) => soma + m.estrelas, 0);
  }

  /** Fases concluídas (acertando ou errando): é o que mede o avanço na trilha. */
  get respondidasTotal(): number {
    return this.modulos.reduce((soma, m) => soma + m.respondidas, 0);
  }

  get estrelasMax(): number {
    return this.modulos.reduce((soma, m) => soma + m.maxEstrelas, 0);
  }

  get percentual(): number {
    return this.estrelasMax ? Math.round((this.respondidasTotal / this.estrelasMax) * 100) : 0;
  }

  get modulosConcluidos(): number {
    return this.modulos.filter((m) => m.status === 'concluido').length;
  }

  get proximoModulo(): ModuloView | null {
    return this.modulos.find((m) => m.status === 'ativo') ?? null;
  }

  get numeroProximo(): number {
    const prox = this.proximoModulo;
    return prox ? this.modulos.indexOf(prox) + 1 : 0;
  }

  get mensagem(): string {
    if (this.modulos.length && this.modulosConcluidos === this.modulos.length) {
      return 'Você completou a trilha inteira!';
    }
    if (this.respondidasTotal === 0) return 'Grandes conquistas começam com o primeiro passo!';
    return 'Ótimo ritmo! Continue de onde parou.';
  }

  faixa(n: number): number[] {
    return Array.from({ length: n }, (_, i) => i + 1);
  }

  ngOnInit() {
    const assunto = this.route.snapshot.queryParamMap.get('assunto')?.trim();

    if (!assunto) {
      this.assuntoPesquisado = this.trilhaSrv.trilha()?.assunto ?? '';
      if (this.modulos.length) this.dicas.mostrarSePrimeira('desafios');
      return;
    }

    const existente = this.trilhaSrv
      .trilhas()
      .find((t) => t.assunto.toLowerCase() === assunto.toLowerCase());

    this.assuntoPesquisado = assunto;

    if (existente) {
      this.trilhaSrv.selecionar(existente.id);
      this.dicas.mostrarSePrimeira('desafios');
      return;
    }

    this.gerar();
  }

  tentarNovamente() {
    this.gerar();
  }

  escolherOutroAssunto() {
    this.router.navigate(['/app/dashboard']); // ajuste para a rota real do dashboard
  }
  // botão de abrir ajuda (reabre quando o usuário quiser)
  abrirAjuda() { this.dicas.abrir('desafios'); }

  private gerar() {
    if (!this.assuntoPesquisado) return;
    this.carregando = true;
    this.erro = '';
    this.assistant.carregarTrilha(this.assuntoPesquisado).subscribe({
      next: () => (this.carregando = false),
      error: () => {
        this.carregando = false;
        this.dicas.mostrarSePrimeira('desafios');
        this.erro = 'Não foi possível gerar os desafios. Tente novamente.';
      },
    });
  }

  avancarParaModulo(m: ModuloView) {
    if (m.status === 'bloqueado') return; // só abre se o anterior estiver completo
    this.router.navigate(['/app/sessao', m.id]);
  }
  
}