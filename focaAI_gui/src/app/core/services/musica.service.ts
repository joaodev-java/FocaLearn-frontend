import { Injectable, signal } from '@angular/core';

const CHAVE = 'focalearn:musica';
const ARQUIVO = 'assets/audio/foco_music.mp3'; 
//Entre 0 e 1, o volume do som (0.25 = 25% do volume máximo)
const VOLUME = 0.25;                    
const PADRAO_LIGADA = true;                

@Injectable({ providedIn: 'root' })
export class MusicaService {
  /** Preferência do aluno (botão liga/desliga). Fica salva no navegador. */
  readonly ligada = signal<boolean>(this.lerPreferencia());

  /** Se o som está de fato tocando agora (pode ser false com "ligada" enquanto espera o 1º clique). */
  readonly tocando = signal(false);

  private audio?: HTMLAudioElement;
  private aguardandoGesto = false;

  constructor() {
    // pausa quando a aba fica em segundo plano e retoma ao voltar
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) this.audio?.pause();
      else if (this.ligada()) this.tentarTocar();
    });

    if (this.ligada()) this.tentarTocar();
  }

  alternar(): void {
    const nova = !this.ligada();
    this.ligada.set(nova);
    this.salvar(nova);
    if (nova) this.tentarTocar();
    else this.audio?.pause();
  }

  private criarAudio(): HTMLAudioElement {
    if (!this.audio) {
      const a = new Audio(ARQUIVO);
      a.loop = true;
      a.volume = VOLUME;
      a.preload = 'auto';
      a.addEventListener('playing', () => this.tocando.set(true));
      a.addEventListener('pause', () => this.tocando.set(false));
      this.audio = a;
    }
    return this.audio;
  }

  private tentarTocar(): void {
    if (this.aguardandoGesto) return;
    this.criarAudio()
      .play()
      .catch((erro: DOMException) => {
        // o navegador bloqueia som antes da primeira interação: espera um clique ou tecla
        if (erro?.name === 'NotAllowedError') this.esperarGesto();
        else console.warn('Não foi possível tocar a música:', erro);
      });
  }

  private esperarGesto(): void {
    if (this.aguardandoGesto) return;
    this.aguardandoGesto = true;

    const iniciar = () => {
      document.removeEventListener('click', iniciar);
      document.removeEventListener('keydown', iniciar);
      this.aguardandoGesto = false;
      if (this.ligada()) this.tentarTocar();
    };
    // "click" (e não pointerdown) porque o Safari do iPhone só libera o som assim
    document.addEventListener('click', iniciar);
    document.addEventListener('keydown', iniciar);
  }

  private lerPreferencia(): boolean {
    try {
      const salva = localStorage.getItem(CHAVE);
      return salva === null ? PADRAO_LIGADA : salva === 'on';
    } catch {
      return PADRAO_LIGADA;
    }
  }

  private salvar(ligada: boolean): void {
    try {
      localStorage.setItem(CHAVE, ligada ? 'on' : 'off');
    } catch {}
  }
}