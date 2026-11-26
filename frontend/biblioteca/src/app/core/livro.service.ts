import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { catchError } from 'rxjs';

import { API } from '../auth/auth.service';
import { tratarErro } from './tratar-erro';

/** Formato que o backend devolve (LivroResponse). */
export interface Livro {
  id: number;
  titulo: string;
  anoPublicacao: number | null;
  disponivel: boolean;
  autorId: number;
  autorNome: string;
}

/** Formato que o backend recebe no POST e no PUT (LivroRequest). */
export interface LivroRequest {
  titulo: string;
  anoPublicacao: number | null;
  autorId: number;
}

@Injectable({ providedIn: 'root' })
export class LivroService {
  private http = inject(HttpClient);
  private url = `${API}/livros`;

  // GET /livros?titulo=...&ano=...  (só manda os filtros preenchidos)
  listar(titulo = '', ano: number | null = null) {
    const params: Record<string, string | number> = {};
    if (titulo) params['titulo'] = titulo;
    if (ano) params['ano'] = ano;

    return this.http.get<Livro[]>(this.url, { params }).pipe(catchError(tratarErro));
  }

  // GET /livros/{id}
  buscarPorId(id: number) {
    return this.http.get<Livro>(`${this.url}/${id}`).pipe(catchError(tratarErro));
  }

  // POST /livros
  criar(dados: LivroRequest) {
    return this.http.post<Livro>(this.url, dados).pipe(catchError(tratarErro));
  }

  // PUT /livros/{id}
  atualizar(id: number, dados: LivroRequest) {
    return this.http.put<Livro>(`${this.url}/${id}`, dados).pipe(catchError(tratarErro));
  }

  // DELETE /livros/{id}
  excluir(id: number) {
    return this.http.delete<void>(`${this.url}/${id}`).pipe(catchError(tratarErro));
  }
}