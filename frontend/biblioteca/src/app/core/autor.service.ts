import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { catchError } from 'rxjs';

import { API } from '../auth/auth.service';
import { Livro } from './livro.service';
import { tratarErro } from './tratar-erro';

/** Formato que o backend devolve (AutorResponse). */
export interface Autor {
  id: number;
  nome: string;
}

/** Formato que o backend recebe no POST e no PUT (AutorRequest). */
export interface AutorRequest {
  nome: string;
}

@Injectable({ providedIn: 'root' })
export class AutorService {
  private http = inject(HttpClient);
  private url = `${API}/autores`;

  // GET /autores?nome=...  (sem filtro, traz todos)
  listar(nome = '') {
    const params: Record<string, string> = {};
    if (nome) params['nome'] = nome;

    return this.http.get<Autor[]>(this.url, { params }).pipe(catchError(tratarErro));
  }

  // GET /autores/{id}
  buscarPorId(id: number) {
    return this.http.get<Autor>(`${this.url}/${id}`).pipe(catchError(tratarErro));
  }

  // GET /autores/{id}/livros  (consulta com filtro no path)
  livrosDoAutor(id: number) {
    return this.http.get<Livro[]>(`${this.url}/${id}/livros`).pipe(catchError(tratarErro));
  }

  // POST /autores
  criar(dados: AutorRequest) {
    return this.http.post<Autor>(this.url, dados).pipe(catchError(tratarErro));
  }

  // PUT /autores/{id}
  atualizar(id: number, dados: AutorRequest) {
    return this.http.put<Autor>(`${this.url}/${id}`, dados).pipe(catchError(tratarErro));
  }

  // DELETE /autores/{id}
  excluir(id: number) {
    return this.http.delete<void>(`${this.url}/${id}`).pipe(catchError(tratarErro));
  }
}