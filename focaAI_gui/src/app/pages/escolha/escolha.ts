import { Component, ElementRef, OnInit, QueryList, ViewChildren } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Assistant, Desafio } from '../../core/services/assistant';

type Fase = 'pergunta' | 'feedback' | 'fim';

@Component({
  selector: 'app-escolha',
  imports: [],
  templateUrl: './escolha.html',
  styleUrl: './escolha.css',
})
export class Escolha implements OnInit {
  readonly letras = ['A', 'B', 'C', 'D'];
  readonly rotuloNivel = { facil: 'Fácil', medio: 'Médio', dificil: 'Difícil' };
  

  assunto = '';
  trilha = '';
  desafios: Desafio[] = [];
  carregando = false;
  erro = '';
  proxima: { rota: string; rotulo: string } | null = null;

  indice = 0;
  selecionada: number | null = null;
  fase: Fase = 'pergunta';
  dicaAberta = false;
  ajudaAberta = false;
  revisando = false;
  confirmandoSaida = false;
  acertos = 0;
  respondidos = 0;

  @ViewChildren('opcao') botoes!: QueryList<ElementRef<HTMLButtonElement>>;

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
    
    this.assistant.trilhaDe(this.assunto).subscribe({
      next: (res) => {
        this.trilha = res.trilha;
        this.desafios = res.desafios.filter((d) => d.tipo === 'escolha');
        this.proxima = this.assistant.proximaEtapa(res.desafios, 'escolha');
        this.indice = 0;
        this.carregando = false;
      },
      error: (err) => {
        this.erro = err?.error?.erro ?? 'Não foi possível gerar os desafios. Tente novamente.';
        this.carregando = false;
      },
    });
  }

  get atual() { return this.desafios[this.indice]; }
  get total() { return this.desafios.length; }
  get ultimo() { return this.indice + 1 >= this.total; }
  get acertou() { return this.selecionada === this.atual.correta; }
  get temProgresso() { return this.respondidos > 0 || this.selecionada !== null; }

  get linhas(): string[] {
  return (this.atual.codigo ?? '').split('\n');
  }

  get preenchimento(): string {
  return this.selecionada !== null ? (this.atual.opcoes?.[this.selecionada] ?? '') : '_______';
  }

  get progresso(): number {
    if (this.fase === 'fim') return 100;
    return ((this.indice + (this.fase === 'feedback' ? 1 : 0)) / this.total) * 100;
  }

  get mensagemFoca(): string {
    if (this.fase === 'feedback') {
      return this.acertou
        ? 'Mandou bem! Vamos para o próximo.'
        : 'Sem pressa, errar faz parte de aprender. Leia a explicação.';
    }
    return this.dicaAberta
      ? 'A pista está aí do lado. Agora é com você.'
      : 'Leia com calma antes de escolher.';
  }

  selecionar(i: number) {
    if (this.fase !== 'pergunta') return;
    this.selecionada = i;
  }

  mover(evento: KeyboardEvent, i: number) {
    const n = this.atual.opcoes?.length ?? 0;
    if (n === 0) return;
    let destino = -1;
    if (evento.key === 'ArrowDown' || evento.key === 'ArrowRight') destino = (i + 1) % n;
    if (evento.key === 'ArrowUp' || evento.key === 'ArrowLeft') destino = (i - 1 + n) % n;
    if (destino < 0) return;
    evento.preventDefault();
    this.selecionar(destino);
    this.botoes.get(destino)?.nativeElement.focus();
  }

  pedirDica() { this.dicaAberta = true; }

  confirmar() {
    if (this.selecionada === null) return;
    this.fase = 'feedback';
    this.respondidos++;
    if (this.acertou) this.acertos++;
  }

  proximo() {
    if (this.ultimo) {
      this.fase = 'fim';
      return;
    }
    this.indice++;
    this.selecionada = null;
    this.fase = 'pergunta';
    this.dicaAberta = false;
    this.revisando = false;
  }

  irParaProxima() {
  if (!this.proxima) return;
  this.router.navigate([this.proxima.rota], { queryParams: { assunto: this.assunto } });
  }

  sair() {
    if (this.temProgresso && this.fase !== 'fim') {
      this.confirmandoSaida = true;
    } else {
      this.irParaDesafios();
    }
  }

  cancelarSaida() { this.confirmandoSaida = false; }

  irParaDesafios() {
    this.router.navigate(['/app/desafios'], { queryParams: { assunto: this.assunto } });
  }
}