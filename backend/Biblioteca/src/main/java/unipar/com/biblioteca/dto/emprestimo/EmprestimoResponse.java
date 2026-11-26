package unipar.com.biblioteca.dto.emprestimo;

import unipar.com.biblioteca.model.Emprestimo;

import java.time.LocalDate;

public record EmprestimoResponse(
        Long id,
        Long livroId,
        String livroTitulo,
        Long usuarioId,
        String usuarioNome,
        LocalDate dataEmprestimo,
        LocalDate dataPrevistaDevolucao,
        LocalDate dataDevolucao
) {
    public static EmprestimoResponse de(Emprestimo e) {
        return new EmprestimoResponse(
                e.getId(),
                e.getLivro().getId(),
                e.getLivro().getTitulo(),
                e.getUsuario().getId(),
                e.getUsuario().getNome(),
                e.getDataEmprestimo(),
                e.getDataPrevistaDevolucao(),
                e.getDataDevolucao()
        );
    }
}