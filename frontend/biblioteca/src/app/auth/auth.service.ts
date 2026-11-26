import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { tap } from 'rxjs';

export const API = 'http://localhost:8080';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);

  readonly token = signal<string | null>(localStorage.getItem('token'));
  readonly logado = computed(() => this.token() !== null);
  
entrar(usuario: string, senha: string) {
  return this.http
    .post<{ access_token: string }>(`${API}/auth/login`, { usuario, senha })
    .pipe(
      tap((resposta) => {
        localStorage.setItem('token', resposta.access_token);
        this.token.set(resposta.access_token);
      }),
    );
}

  sair() {
    localStorage.removeItem('token');
    this.token.set(null);
  }
}