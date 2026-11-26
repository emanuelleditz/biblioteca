import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';

import { Autor, AutorService } from '../../core/autor.service';
import { AvisoService } from '../../core/aviso.service';
import { Livro, LivroRequest, LivroService } from '../../core/livro.service';

@Component({
  selector: 'app-livro-lista',
  imports: [FormsModule, RouterLink],
  templateUrl: './livro-lista.html',
  styleUrl: './livro-lista.css',
})
export class LivroLista {
  private livroService = inject(LivroService);
  private autorService = inject(AutorService);
  private aviso = inject(AvisoService);

  // Lista e estados da tela
  protected livros = signal<Livro[]>([]);
  protected carregando = signal(true);
  protected erro = signal<string | null>(null);

  // Filtros (na mesma tela)
  protected filtroTitulo = signal('');
  protected filtroAno = signal<number | null>(null);

  // Popup de cadastro e edição
  protected modalAberto = signal(false);
  protected editandoId = signal<number | null>(null); // null = cadastro, número = edição
  protected titulo = signal('');
  protected anoPublicacao = signal<number | null>(null);
  protected autorId = signal<number | null>(null);
  protected autores = signal<Autor[]>([]); // opções do <select> (relacionamento 1:N)
  protected erroModal = signal<string | null>(null);
  protected salvando = signal(false);

  ngOnInit() {
    this.carregar();
    this.autorService.listar().subscribe({
      next: (lista) => this.autores.set(lista),
      error: (e: Error) => this.erro.set(e.message),
    });
  }

  // GET /livros com os filtros preenchidos
  carregar() {
    this.carregando.set(true);
    this.erro.set(null);

    this.livroService
      .listar(this.filtroTitulo().trim(), this.filtroAno())
      .pipe(finalize(() => this.carregando.set(false)))
      .subscribe({
        next: (lista) => this.livros.set(lista),
        error: (e: Error) => this.erro.set(e.message),
      });
  }

  limparFiltros() {
    this.filtroTitulo.set('');
    this.filtroAno.set(null);
    this.carregar();
  }

  // ---- Popup ----

  abrirNovo() {
    this.editandoId.set(null);
    this.titulo.set('');
    this.anoPublicacao.set(null);
    this.autorId.set(null);
    this.erroModal.set(null);
    this.modalAberto.set(true);
  }

  abrirEdicao(livro: Livro) {
    this.editandoId.set(livro.id);
    this.titulo.set(livro.titulo);
    this.anoPublicacao.set(livro.anoPublicacao);
    this.autorId.set(livro.autorId);
    this.erroModal.set(null);
    this.modalAberto.set(true);
  }

  fecharModal() {
    this.modalAberto.set(false);
  }

  salvar() {
    // 1. Validação antes de enviar
    const ano = this.anoPublicacao();
    if (!this.titulo().trim()) {
      this.erroModal.set('Informe o título do livro.');
      return;
    }
    if (!this.autorId()) {
      this.erroModal.set('Escolha o autor.');
      return;
    }
    if (ano !== null && (ano < 1 || ano > new Date().getFullYear())) {
      this.erroModal.set('Informe um ano de publicação válido.');
      return;
    }

    // 2. Corpo no formato que o backend espera
    const dados: LivroRequest = {
      titulo: this.titulo().trim(),
      anoPublicacao: ano,
      autorId: this.autorId()!,
    };

    // 3. Com id → PUT (editar) · sem id → POST (cadastrar)
    const id = this.editandoId();
    const pedido = id ? this.livroService.atualizar(id, dados) : this.livroService.criar(dados);

    this.salvando.set(true);
    this.erroModal.set(null);

    pedido.pipe(finalize(() => this.salvando.set(false))).subscribe({
      next: () => {
        this.fecharModal();
        this.aviso.mostrar(id ? 'Livro atualizado com sucesso.' : 'Livro cadastrado com sucesso.');
        this.carregar();
      },
      error: (e: Error) => this.erroModal.set(e.message),
    });
  }

  // ---- Exclusão ----

  excluir(livro: Livro) {
    if (!confirm(`Deseja excluir o livro "${livro.titulo}"?`)) return;

    this.livroService.excluir(livro.id).subscribe({
      next: () => {
        this.aviso.mostrar('Livro excluído com sucesso.');
        this.carregar();
      },
      error: (e: Error) => this.erro.set(e.message),
    });
  }
}