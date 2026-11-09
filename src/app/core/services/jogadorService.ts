import { Injectable, signal } from '@angular/core';

const CHAVE_NICK = 'focalearn-nick';
const CHAVE_ID = 'focalearn-id';

const ADJETIVOS = ['Curioso', 'Veloz', 'Atento', 'Esperto', 'Calmo', 'Agil'];
const ANIMAIS = ['Foca', 'Pinguim', 'Lontra', 'Coruja', 'Raposa', 'Baleia'];

@Injectable({ providedIn: 'root' })
export class JogadorService {
  readonly id = this.lerId();
  readonly nick = signal<string>(this.ler(CHAVE_NICK));

  sugerir(): string {
    const pick = (l: string[]) => l[Math.floor(Math.random() * l.length)];
    return `${pick(ANIMAIS)}${pick(ADJETIVOS)}${Math.floor(10 + Math.random() * 90)}`;
  }

  // devolve a mensagem de erro, ou null se o apelido é válido
  validar(texto: string): string | null {
    const t = texto.trim();
    if (t.length < 3) return 'Use pelo menos 3 caracteres.';
    if (t.length > 20) return 'Use no máximo 20 caracteres.';
    if (!/^[\p{L}\p{N}_-]+$/u.test(t)) return 'Use só letras, números, _ ou -, sem espaços.';
    return null;
  }

  definir(texto: string): string | null {
    const erro = this.validar(texto);
    if (erro) return erro;
    const t = texto.trim();
    this.nick.set(t);
    this.gravar(CHAVE_NICK, t);
    return null;
  }

  // para zerar entre participantes de um teste
  reiniciar() {
    this.nick.set('');
    try {
      localStorage.removeItem(CHAVE_NICK);
      localStorage.removeItem(CHAVE_ID);
    } catch { /* sem armazenamento */ }
  }

  private lerId(): string {
    let id = this.ler(CHAVE_ID);
    if (!id) {
      id = crypto.randomUUID();
      this.gravar(CHAVE_ID, id);
    }
    return id;
  }

  private ler(chave: string): string {
    try { return localStorage.getItem(chave) ?? ''; } catch { return ''; }
  }

  private gravar(chave: string, valor: string) {
    try { localStorage.setItem(chave, valor); } catch { /* sem armazenamento */ }
  }
}