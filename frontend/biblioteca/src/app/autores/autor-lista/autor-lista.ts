import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';

import { Autor, AutorService } from '../../core/autor.service';
import { AvisoService } from '../../core/aviso.service';

@Component({
  selector: 'app-autor-lista',
  imports: [FormsModule, RouterLink],
  templateUrl: './autor-lista.html',
  styleUrl: './autor-lista.css',
})
export class AutorLista {
  private autorService = inject(AutorService);
  private aviso = inject(AvisoService);

  // Lista e estados da tela
  protected autores = signal<Autor[]>([]);
  protected carregando = signal(true);
  protected erro = signal<string | null>(null);

  // Filtro
  protected filtroNome = signal('');

  // Popup de cadastro e edição
  protected modalAberto = signal(false);
  protected editandoId = signal<number | null>(null);
  protected nome = signal('');
  protected erroModal = signal<string | null>(null);
  protected salvando = signal(false);

  ngOnInit() {
    this.carregar();
  }

  // GET /autores?nome=...
  carregar() {
    this.carregando.set(true);
    this.erro.set(null);

    this.autorService
      .listar(this.filtroNome().trim())
      .pipe(finalize(() => this.carregando.set(false)))
      .subscribe({
        next: (lista) => this.autores.set(lista),
        error: (e: Error) => this.erro.set(e.message),
      });
  }

  limparFiltros() {
    this.filtroNome.set('');
    this.carregar();
  }

  // ---- Popup ----

  abrirNovo() {
    this.editandoId.set(null);
    this.nome.set('');
    this.erroModal.set(null);
    this.modalAberto.set(true);
  }

  abrirEdicao(autor: Autor) {
    this.editandoId.set(autor.id);
    this.nome.set(autor.nome);
    this.erroModal.set(null);
    this.modalAberto.set(true);
  }

  fecharModal() {
    this.modalAberto.set(false);
  }

  salvar() {
    if (!this.nome().trim()) {
      this.erroModal.set('Informe o nome do autor.');
      return;
    }

    const dados = { nome: this.nome().trim() };
    const id = this.editandoId();
    const pedido = id ? this.autorService.atualizar(id, dados) : this.autorService.criar(dados);

    this.salvando.set(true);
    this.erroModal.set(null);

    pedido.pipe(finalize(() => this.salvando.set(false))).subscribe({
      next: () => {
        this.fecharModal();
        this.aviso.mostrar(id ? 'Autor atualizado com sucesso.' : 'Autor cadastrado com sucesso.');
        this.carregar();
      },
      error: (e: Error) => this.erroModal.set(e.message),
    });
  }

  // ---- Exclusão ----

  excluir(autor: Autor) {
    if (!confirm(`Deseja excluir o autor "${autor.nome}"?`)) return;

    this.autorService.excluir(autor.id).subscribe({
      next: () => {
        this.aviso.mostrar('Autor excluído com sucesso.');
        this.carregar();
      },
      error: (e: Error) => this.erro.set(e.message),
    });
  }
}