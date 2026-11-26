import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';

import { AvisoService } from '../../core/aviso.service';
import { Emprestimo, EmprestimoRequest, EmprestimoService } from '../../core/emprestimo.service';
import { Livro, LivroService } from '../../core/livro.service';
import { Usuario, UsuarioService } from '../../core/usuario.service';

@Component({
  selector: 'app-emprestimo-lista',
  imports: [FormsModule],
  templateUrl: './emprestimo-lista.html',
  styleUrl: './emprestimo-lista.css',
})
export class EmprestimoLista {
  private emprestimoService = inject(EmprestimoService);
  private livroService = inject(LivroService);
  private usuarioService = inject(UsuarioService);
  private aviso = inject(AvisoService);

  protected emprestimos = signal<Emprestimo[]>([]);
  protected carregando = signal(true);
  protected erro = signal<string | null>(null);

  protected filtroUsuarioId = signal<number | null>(null);
  protected soAbertos = signal(false);

  protected usuarios = signal<Usuario[]>([]);
  protected livros = signal<Livro[]>([]);

  protected modalAberto = signal(false);
  protected editandoId = signal<number | null>(null);
  protected livroOriginalId = signal<number | null>(null); // livro do empréstimo que está sendo editado
  protected livroId = signal<number | null>(null);
  protected usuarioId = signal<number | null>(null);
  protected dataPrevista = signal(''); // o <input type="date"> trabalha com texto "2026-11-30"
  protected erroModal = signal<string | null>(null);
  protected salvando = signal(false);


  protected livrosParaEscolher = computed(() =>
    this.livros().filter((l) => l.disponivel || l.id === this.livroOriginalId()),
  );

  ngOnInit() {
    this.carregar();
    this.usuarioService.listar().subscribe({
      next: (lista) => this.usuarios.set(lista),
      error: (e: Error) => this.erro.set(e.message),
    });
  }

  
  carregar() {
    this.carregando.set(true);
    this.erro.set(null);

    this.emprestimoService
      .listar(this.filtroUsuarioId(), this.soAbertos())
      .pipe(finalize(() => this.carregando.set(false)))
      .subscribe({
        next: (lista) => this.emprestimos.set(lista),
        error: (e: Error) => this.erro.set(e.message),
      });
  }

  limparFiltros() {
    this.filtroUsuarioId.set(null);
    this.soAbertos.set(false);
    this.carregar();
  }

  formatar(data: string | null) {
    return data ? data.split('-').reverse().join('/') : '—';
  }

  atrasado(e: Emprestimo) {
  return !e.dataDevolucao && e.dataPrevistaDevolucao < this.hoje();
}

private hoje() {
  const d = new Date();
  const mes = String(d.getMonth() + 1).padStart(2, '0');
  const dia = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mes}-${dia}`;
}

  // ---- Popup ----

  private carregarLivros() {
    this.livroService.listar().subscribe({
      next: (lista) => this.livros.set(lista),
      error: (e: Error) => this.erroModal.set(e.message),
    });
  }

  abrirNovo() {
    this.editandoId.set(null);
    this.livroOriginalId.set(null);
    this.livroId.set(null);
    this.usuarioId.set(null);
    this.dataPrevista.set('');
    this.erroModal.set(null);
    this.carregarLivros();
    this.modalAberto.set(true);
  }

  abrirEdicao(e: Emprestimo) {
    this.editandoId.set(e.id);
    this.livroOriginalId.set(e.livroId);
    this.livroId.set(e.livroId);
    this.usuarioId.set(e.usuarioId);
    this.dataPrevista.set(e.dataPrevistaDevolucao);
    this.erroModal.set(null);
    this.carregarLivros();
    this.modalAberto.set(true);
  }

  fecharModal() {
    this.modalAberto.set(false);
  }

  salvar() {
    if (!this.livroId() || !this.usuarioId() || !this.dataPrevista()) {
      this.erroModal.set('Escolha o livro, o usuário e a data prevista de devolução.');
      return;
    }

    const dados: EmprestimoRequest = {
      livroId: this.livroId()!,
      usuarioId: this.usuarioId()!,
      dataPrevistaDevolucao: this.dataPrevista(),
    };

    const id = this.editandoId();
    const pedido = id
      ? this.emprestimoService.atualizar(id, dados)
      : this.emprestimoService.criar(dados);

    this.salvando.set(true);
    this.erroModal.set(null);

    pedido.pipe(finalize(() => this.salvando.set(false))).subscribe({
      next: () => {
        this.fecharModal();
        this.aviso.mostrar(id ? 'Empréstimo atualizado com sucesso.' : 'Empréstimo registrado com sucesso.');
        this.carregar();
      },
      error: (e: Error) => this.erroModal.set(e.message),
    });
  }

  // ---- Entrega e exclusão ----

  confirmarEntrega(e: Emprestimo) {
    if (!confirm(`Confirmar a entrega do livro "${e.livroTitulo}" por ${e.usuarioNome}?`)) return;

    this.emprestimoService.entregar(e.id).subscribe({
      next: () => {
        this.aviso.mostrar('Entrega confirmada. O livro voltou a ficar disponível.');
        this.carregar();
      },
      error: (erro: Error) => this.erro.set(erro.message),
    });
  }

  excluir(e: Emprestimo) {
    if (!confirm(`Deseja excluir o empréstimo do livro "${e.livroTitulo}"?`)) return;

    this.emprestimoService.excluir(e.id).subscribe({
      next: () => {
        this.aviso.mostrar('Empréstimo excluído com sucesso.');
        this.carregar();
      },
      error: (erro: Error) => this.erro.set(erro.message),
    });
  }
}