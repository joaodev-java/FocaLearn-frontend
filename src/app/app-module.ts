import { NgModule, provideBrowserGlobalErrorListeners } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { provideHttpClient } from '@angular/common/http';

import { AppRoutingModule } from './app-routing-module';
import { App } from './app.component';
import { HomeComponent } from './pages/home/home.component';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { DesafiosComponent } from './pages/desafios/desafios.component';
import { Complete } from './pages/complete/complete';
import { Escolha } from './pages/escolha/escolha';
import { SidebarService } from './core/services/sidebar';
import { Universo } from './pages/universo/universo';
import { UniversoFaixa } from './pages/home/universo-faixa/universo-faixa';
import { OrdenarCodigo } from './pages/ordenar-codigo/ordenar-codigo';
import { Sessao } from './pages/sessao/sessao';
import { QuestaoOpcoes } from './pages/questao-opcoes/questao-opcoes';
import { CacarBug } from './pages/cacar-bug/cacar-bug';
import { CentralInvestigacao } from './pages/central-investigacao/central-investigacao';
import { Galaxia } from './pages/galaxia/galaxia';
import { DicaModal } from './shared/dica-modal/dica-modal.component';



@NgModule({
  declarations: [App],
  imports: [
    BrowserModule,
    FormsModule,
    AppRoutingModule,
    ReactiveFormsModule,
    DashboardComponent,
    HomeComponent,
    DesafiosComponent,
    Complete,
    Escolha,
    OrdenarCodigo,
    CacarBug,
    CentralInvestigacao,
    Universo,
    UniversoFaixa,
    Sessao,
    QuestaoOpcoes,
    Galaxia,
    DicaModal,
    
  ],
  providers: [provideBrowserGlobalErrorListeners(), provideHttpClient()],
  bootstrap: [App],
})
export class AppModule {}