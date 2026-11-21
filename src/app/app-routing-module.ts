import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import {HomeComponent} from './pages/home/home.component';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { DesafiosComponent } from './pages/desafios/desafios.component';
import { MainLayoutComponent } from './pages/main_layout/main-layout.component';
import {Complete} from './pages/complete/complete';
import { Escolha } from './pages/escolha/escolha';
import { OrdenarCodigo } from './pages/ordenar-codigo/ordenar-codigo';
import {CentralInvestigacao} from './pages/central-investigacao/central-investigacao';
import { Universo } from './pages/universo/universo';
import { Sessao } from './pages/sessao/sessao';
import { Galaxia } from './pages/galaxia/galaxia';
import { DicaModal } from './shared/dica-modal/dica-modal.component';



export const routes: Routes = [
  { path: '', component: HomeComponent }, // Página inicial limpa (sem sidebar)
  { 
    path: 'app', 
    component: MainLayoutComponent, // O componente que contém o sidebar e o <router-outlet> interno
    children: [
      { path: 'dashboard', component: DashboardComponent },
      { path: 'desafios', component: DesafiosComponent },
      { path: 'complete', component: Complete },
      { path: 'escolha', component: Escolha },
      { path: 'universo', component: Universo },
      { path: 'universo/:assuntoId', component: Universo},
      { path: 'progresso', component: Universo },
      { path: 'ordenar-codigo', component: OrdenarCodigo },
      {path: 'central-investigacao', component: CentralInvestigacao},
      { path: 'progresso/:assuntoId', component: Universo },
      { path: 'sessao/:n', component: Sessao },
      { path: 'galaxia', component: Galaxia }, 
      { path: 'dica', component: DicaModal }
    ]
  },
  { path: '**', redirectTo: '' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
