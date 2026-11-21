import { Component, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { JogadorService } from '../../core/services/jogadorService';
import { RankingService } from '../../core/services/rankingService';
import { DicasService } from '../../core/services/dicas.service';
import { TrilhaService } from '../../core/services/trilha.service';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
})
export class HomeComponent {
  private jogador = inject(JogadorService);
  private ranking = inject(RankingService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private dicas = inject(DicasService);
  private trilhaService = inject(TrilhaService);


  readonly sugestao = this.jogador.sugerir();
  erro = '';
  trocando = false;


  ngOnInit() {
    if (!this.trilhaService.trilha()) {
      this.trilhaService.carregarDaApi().subscribe();
    }
  }
  constructor() {
    // /?novo=1 zera este navegador: útil entre um participante e outro do teste
    if (this.route.snapshot.queryParamMap.get('novo') === '1') {
      this.jogador.reiniciar();
      this.ranking.limpar();
      this.dicas.resetar();
    }
  }

  get existente(): string {
  return this.trocando ? '' : this.jogador.nick();
}
  trocarNome() {
    this.trocando = true;
    this.erro = '';
    setTimeout(() => document.getElementById('nome')?.focus());
  }

  entrar(valor: string) {
    const erro = this.jogador.definir(valor);
    if (erro) {
      this.erro = erro;
      return;
    }
    this.erro = '';
    this.router.navigate(['/app/dashboard']); // ajuste para a rota real do dashboard
  }
}