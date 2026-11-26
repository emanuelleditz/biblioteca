package unipar.com.biblioteca.dto.emprestimo;

import java.time.LocalDate;

public record EmprestimoRequest(Long livroId, Long usuarioId, LocalDate dataPrevistaDevolucao) {}