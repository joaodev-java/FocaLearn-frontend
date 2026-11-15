import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { SidebarService } from '../../core/services/sidebar';
import { BotaoMusica } from '../botao-musica/botao-musica';


@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, BotaoMusica],
  templateUrl: './main-layout.component.html',
  styleUrl: './main-layout.component.css',
})
export class MainLayoutComponent {
  sidebar = inject(SidebarService);

  private readonly router = inject(Router);

  navegarInicio() {
    this.router.navigate(['/app/dashboard']);
  }

  testarUniverso() {
  console.log('Clique no Universo');
  }
  showProgressoModal = signal(false);

  abrirModal() {
    this.showProgressoModal.set(true);
  }

  fecharModal() {
    this.showProgressoModal.set(false);
  }


}
