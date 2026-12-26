import { Routes } from '@angular/router';

import { Home } from './pages/home/home';
import { Login } from './pages/login/login';
import { Cadastro } from './pages/cadastro/cadastro';
import { DetalhesImoveis } from './pages/imoveis/detalhes-imoveis/detalhes-imoveis';
import { CadastrarImoveis } from './pages/imoveis/cadastrar-imoveis/cadastrar-imoveis';
import { MeusImoveis } from './pages/meus-imoveis/meus-imoveis';
import { Corretor } from './pages/corretor/corretor';
import { authGuard } from './guards/auth-guard';
import { ExplorarImoveis } from './pages/imoveis/explorar-imoveis/explorar-imoveis';

export const routes: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },

  { path: 'home', component: Home },

  { path: 'login', component: Login },

  { path: 'cadastro', component: Cadastro },

  { path: 'imovel/:id', component: DetalhesImoveis },

  {
    path: 'cadastrar-imoveis',
    component: CadastrarImoveis,
    canActivate: [authGuard],
  },
  {
    path: 'imoveis/explorar',
    component: ExplorarImoveis,
  },

  {
    path: 'meus-imoveis',
    component: MeusImoveis,
    canActivate: [authGuard],
  },

  {
    path: 'corretor',
    component: Corretor,
    canActivate: [authGuard],
  },

  { path: '**', redirectTo: 'home' },
];