import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';

import { Livro, LivroService } from '../../core/livro.service';

@Component({
  selector: 'app-livro-detalhe',
  imports: [RouterLink],
  templateUrl: './livro-detalhe.html',
  styleUrl: './livro-detalhe.css',
})
export class LivroDetalhe {
  private livroService = inject(LivroService);
  private route = inject(ActivatedRoute);

  protected livro = signal<Livro | null>(null);
  protected carregando = signal(true);
  protected erro = signal<string | null>(null);

  ngOnInit() {
    // Lê o :id da URL (ex.: /livros/3 → 3) e busca na API: GET /livros/3
    const id = Number(this.route.snapshot.paramMap.get('id'));

    this.livroService
      .buscarPorId(id)
      .pipe(finalize(() => this.carregando.set(false)))
      .subscribe({
        next: (livro) => this.livro.set(livro),
        error: (e: Error) => this.erro.set(e.message),
      });
  }
}