import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { catchError } from 'rxjs';

import { API } from '../auth/auth.service';
import { tratarErro } from './tratar-erro';

/** Formato que o backend devolve (EmprestimoResponse). As datas chegam como "2026-11-23". */
export interface Emprestimo {
  id: number;
  livroId: number;
  livroTitulo: string;
  usuarioId: number;
  usuarioNome: string;
  dataEmprestimo: string;
  dataPrevistaDevolucao: string;
  dataDevolucao: string | null; // null = ainda não foi entregue
}

/** Formato que o backend recebe no POST e no PUT (EmprestimoRequest). */
export interface EmprestimoRequest {
  livroId: number;
  usuarioId: number;
  dataPrevistaDevolucao: string;
}

@Injectable({ providedIn: 'root' })
export class EmprestimoService {
  private http = inject(HttpClient);
  private url = `${API}/emprestimos`;

  // GET /emprestimos?usuarioId=...&abertos=true  (só manda os filtros preenchidos)
  listar(usuarioId: number | null = null, abertos = false) {
    const params: Record<string, string | number> = {};
    if (usuarioId) params['usuarioId'] = usuarioId;
    if (abertos) params['abertos'] = 'true';

    return this.http.get<Emprestimo[]>(this.url, { params }).pipe(catchError(tratarErro));
  }

  // POST /emprestimos
  criar(dados: EmprestimoRequest) {
    return this.http.post<Emprestimo>(this.url, dados).pipe(catchError(tratarErro));
  }

  // PUT /emprestimos/{id}
  atualizar(id: number, dados: EmprestimoRequest) {
    return this.http.put<Emprestimo>(`${this.url}/${id}`, dados).pipe(catchError(tratarErro));
  }

  // DELETE /emprestimos/{id}
  excluir(id: number) {
    return this.http.delete<void>(`${this.url}/${id}`).pipe(catchError(tratarErro));
  }

  // POST /emprestimos/{id}/entrega  (não tem corpo: por isso o null)
  entregar(id: number) {
    return this.http.post<Emprestimo>(`${this.url}/${id}/entrega`, null).pipe(catchError(tratarErro));
  }
}