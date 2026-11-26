import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';

import { Autor, AutorService } from '../../core/autor.service';
import { Livro } from '../../core/livro.service';

@Component({
  selector: 'app-autor-livros',
  imports: [RouterLink],
  templateUrl: './autor-livros.html',
  styleUrl: './autor-livros.css',
})
export class AutorLivros {
  private autorService = inject(AutorService);
  private route = inject(ActivatedRoute);

  protected autor = signal<Autor | null>(null);
  protected livros = signal<Livro[]>([]);
  protected carregando = signal(true);
  protected erro = signal<string | null>(null);

  ngOnInit() {
    // Lê o :id da URL (ex.: /autores/1/livros → 1)
    const id = Number(this.route.snapshot.paramMap.get('id'));

    // Nome do autor para o título da tela
    this.autorService.buscarPorId(id).subscribe({
      next: (autor) => this.autor.set(autor),
      error: (e: Error) => this.erro.set(e.message),
    });

    // GET /autores/{id}/livros
    this.autorService
      .livrosDoAutor(id)
      .pipe(finalize(() => this.carregando.set(false)))
      .subscribe({
        next: (lista) => this.livros.set(lista),
        error: (e: Error) => this.erro.set(e.message),
      });
  }
}