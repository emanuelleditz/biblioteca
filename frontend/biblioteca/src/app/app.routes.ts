import { Routes } from '@angular/router';

import { AutorLista } from './autores/autor-lista/autor-lista';
import { AutorLivros } from './autores/autor-livros/autor-livros';
import { logadoGuard } from './auth/logado.guard';
import { EmprestimoLista } from './emprestimos/emprestimo-lista/emprestimo-lista';
import { LivroDetalhe } from './livros/livro-detalhe/livro-detalhe';
import { LivroLista } from './livros/livro-lista/livro-lista';
import { Login } from './login/login';

export const routes: Routes = [
  { path: '', redirectTo: 'livros', pathMatch: 'full' },
  { path: 'login', component: Login },

  // Telas protegidas: sem token, o guard manda para /login
  { path: 'livros', component: LivroLista, canActivate: [logadoGuard] },
  { path: 'livros/:id', component: LivroDetalhe, canActivate: [logadoGuard] },
  { path: 'autores', component: AutorLista, canActivate: [logadoGuard] },
  { path: 'autores/:id/livros', component: AutorLivros, canActivate: [logadoGuard] },
  { path: 'emprestimos', component: EmprestimoLista, canActivate: [logadoGuard] },

  { path: '**', redirectTo: 'livros' },
];