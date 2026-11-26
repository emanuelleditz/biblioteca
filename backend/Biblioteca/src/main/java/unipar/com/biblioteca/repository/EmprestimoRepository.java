package unipar.com.biblioteca.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import unipar.com.biblioteca.model.Emprestimo;

import java.util.List;

public interface EmprestimoRepository extends JpaRepository<Emprestimo, Long> {
    List<Emprestimo> findByUsuarioId(Long usuarioId);
    boolean existsByLivroId(Long livroId);
    boolean existsByUsuarioId(Long usuarioId); // usado se o UsuarioService checa empréstimos antes de excluir
}