import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { JogadorService } from '../../core/services/jogadorService';
import { UniversoFaixa } from '../home/universo-faixa/universo-faixa';

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink, UniversoFaixa],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
})
export class DashboardComponent {
  private router = inject(Router);
  private jogador = inject(JogadorService);

  readonly nick = this.jogador.nick;
  readonly atalhos = ['Java', 'Spring Boot', 'SQL', 'Python', 'React'];
  aviso = '';

  readonly features = [
    { title: '5 formatos de desafio', description: 'Escolha, complete, ordene, encontre o bug e investigue um caso.' },
    { title: 'Desafios sob medida', description: 'A IA cria os desafios sobre o assunto que você digitar.' },
    { title: 'Seu universo', description: 'Cada assunto vira um sistema solar: veja o que já estudou e o que falta.' },
    { title: 'Ranking', description: 'Compare acertos e tempo com outras pessoas, usando só o seu apelido.' },
  ];

  constructor() {
    // quem chegar aqui direto, sem passar pela Home, volta para escolher o nome
    if (!this.nick()) this.router.navigate(['/']);
  }

  buscar(texto: string) {
    const assunto = texto.trim();
    if (!assunto) {
      this.aviso = 'Digite um assunto para começar.';
      return;
    }
    this.aviso = '';
    this.router.navigate(['/app/desafios'], { queryParams: { assunto } });
  }
}