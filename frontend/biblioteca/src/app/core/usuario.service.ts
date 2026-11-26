import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { catchError } from 'rxjs';

import { API } from '../auth/auth.service';
import { tratarErro } from './tratar-erro';

/** Formato que o backend devolve (UsuarioResponse). */
export interface Usuario {
  id: number;
  nome: string;
  usuario: string;
}

@Injectable({ providedIn: 'root' })
export class UsuarioService {
  private http = inject(HttpClient);
  private url = `${API}/usuarios`;

  // GET /usuarios  (usado nos selects da tela de empréstimos)
  listar() {
    return this.http.get<Usuario[]>(this.url).pipe(catchError(tratarErro));
  }
}