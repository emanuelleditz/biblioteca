import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

import { AuthService } from './auth/auth.service';
import { AvisoService } from './core/aviso.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <!-- O menu só aparece para quem está logado -->
    @if (auth.logado()) {
      <nav>
        <span class="marca">Biblioteca</span>
        <a routerLink="/livros" routerLinkActive="ativo">Livros</a>
        <a routerLink="/autores" routerLinkActive="ativo">Autores</a>
        <a routerLink="/emprestimos" routerLinkActive="ativo">Empréstimos</a>
        <button (click)="sair()">Sair</button>
      </nav>
    }

    <!-- Mensagem de sucesso (salvou, excluiu, entregou...) -->
    @if (aviso.mensagem()) {
      <div class="aviso">
        <p class="sucesso">{{ aviso.mensagem() }}</p>
      </div>
    }

    <router-outlet />
  `,
})
export class App {
  protected auth = inject(AuthService);
  protected aviso = inject(AvisoService);
  private router = inject(Router);

  sair() {
    this.auth.sair();
    this.router.navigate(['/login']);
  }
}