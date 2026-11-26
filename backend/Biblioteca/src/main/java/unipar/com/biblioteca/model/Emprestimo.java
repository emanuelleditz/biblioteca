package unipar.com.biblioteca.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Entity
@Getter
@NoArgsConstructor
public class Emprestimo {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "livro_id", nullable = false)
    private Livro livro;

    @ManyToOne(optional = false)
    @JoinColumn(name = "usuario_id", nullable = false)
    private Usuario usuario;

    @Column(nullable = false)
    private LocalDate dataEmprestimo;

    @Column(nullable = false)
    private LocalDate dataPrevistaDevolucao;

    private LocalDate dataDevolucao;

    public Emprestimo(Livro livro, Usuario usuario, LocalDate dataPrevistaDevolucao) {
        livro.marcarComoEmprestado();
        this.livro = livro;
        this.usuario = usuario;
        this.dataEmprestimo = LocalDate.now();
        this.dataPrevistaDevolucao = dataPrevistaDevolucao;
    }

    public void atualizar(Livro novoLivro, Usuario usuario, LocalDate dataPrevistaDevolucao) {
        if (!livro.getId().equals(novoLivro.getId())) {
            novoLivro.marcarComoEmprestado(); // o livro novo sai da estante
            livro.marcarComoDisponivel();     // o antigo volta
            this.livro = novoLivro;
        }
        this.usuario = usuario;
        this.dataPrevistaDevolucao = dataPrevistaDevolucao;
    }

    public void entregar() {
        this.dataDevolucao = LocalDate.now();
        this.livro.marcarComoDisponivel();
    }

    public boolean isEntregue() {
        return dataDevolucao != null;
    }
}