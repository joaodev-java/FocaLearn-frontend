import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { Assistant, DesafioComplete } from '../../core/services/assistant';

@Component({
  selector: 'app-complete',
  imports: [CommonModule],
  templateUrl: './complete.html',
  styleUrl: './complete.css',
})
export class Complete implements OnInit {
  assunto = '';
  desafios: DesafioComplete[] = [];
  indice = 0;
  selecionada: number | null = null;
  verificado = false;
  acertos = 0;
  finalizado = false;
  carregando = false;
  erro = '';
  aviso = '';
  proxima: { rota: string; rotulo: string } | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private assistant: Assistant
  ) {}

  ngOnInit() {
    this.assunto = this.route.snapshot.queryParamMap.get('assunto') ?? '';
    this.carregar();
  }

  carregar() {
    if (!this.assunto.trim()) {
      this.erro = 'Escolha um assunto para gerar os desafios.';
      return;
    }

    this.carregando = true;
    this.erro = '';

    this.assistant.gerarComplete(this.assunto).subscribe({
      next: (lista) => {
        this.desafios = lista;
        this.indice = 0;
        this.acertos = 0;
        this.selecionada = null;
        this.verificado = false;
        this.finalizado = false;
        this.carregando = false;
        if (lista.length === 0) {
          this.erro = 'Não há desafios de completar para este assunto.';
          return;
        }
        this.descobrirProxima();
      },
      error: (err) => {
        this.erro = err?.error?.erro ?? 'Não foi possível gerar os desafios. Tente novamente.';
        this.carregando = false;
      },
    });
  }

  // Este componente tem endpoint próprio, então a próxima etapa vem da trilha em cache.
  private descobrirProxima() {
    this.assistant.trilhaDe(this.assunto).subscribe({
      next: (res) => {
        this.proxima = this.assistant.proximaEtapa(res.desafios, 'complete');
      },
      error: () => {
        this.proxima = null; // sem trilha, apenas não oferece a próxima etapa
      },
    });
  }

  get atual(): DesafioComplete {
  return this.desafios[this.indice];
  }

  get linhas(): string[] {
    return (this.atual?.codigo ?? '').split('\n');
  }

  get preenchimento(): string {
    const a = this.atual;
    return a && this.selecionada !== null ? a.opcoes[this.selecionada] : '_______';
  }

  get progresso(): number {
    if (this.desafios.length === 0) return 0;
    return ((this.indice + (this.verificado ? 1 : 0)) / this.desafios.length) * 100;
  }

  get acertou(): boolean {
    return this.selecionada === this.atual?.correta;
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
    if (this.acertou) this.acertos++;
  }

  proximo() {
    if (this.indice + 1 >= this.desafios.length) {
      this.finalizado = true;
      return;
    }
    this.indice++;
    this.selecionada = null;
    this.verificado = false;
  }

  irParaProxima() {
    if (!this.proxima) return;
    this.router.navigate([this.proxima.rota], { queryParams: { assunto: this.assunto } });
  }

  voltar() {
    this.router.navigate(['/app/desafios'], { queryParams: { assunto: this.assunto } });
  }
}